-- Keep domain writes behind the Express BFF and make critical multi-table changes atomic.
-- Apply manually only to the personal MeetSphere Supabase project.

revoke insert, update, delete on public.profiles from authenticated;
revoke insert, update, delete on public.friend_requests from authenticated;
revoke insert, update, delete on public.user_blocks from authenticated;
revoke insert, update, delete on public.reports from authenticated;
revoke insert, update, delete on public.notification_preferences from authenticated;
revoke insert, update, delete on public.practice_session_notes from authenticated;
revoke update on public.notifications from authenticated;
revoke update (read_at) on public.notifications from authenticated;

-- Preserve moderation history after either administrator or target account deletion.
alter table public.moderation_actions
  drop constraint if exists moderation_actions_admin_id_fkey,
  drop constraint if exists moderation_actions_target_id_fkey;

alter table public.moderation_actions
  alter column admin_id drop not null,
  alter column target_id drop not null;

alter table public.moderation_actions
  add constraint moderation_actions_admin_id_fkey
    foreign key (admin_id) references public.profiles(id) on delete set null,
  add constraint moderation_actions_target_id_fkey
    foreign key (target_id) references public.profiles(id) on delete set null;

create or replace function public.respond_to_friend_request(
  p_request_id uuid,
  p_recipient_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  request_row public.friend_requests;
  user_a uuid;
  user_b uuid;
begin
  if p_status not in ('accepted', 'rejected') then
    raise exception 'Unsupported friend request status';
  end if;

  select * into request_row
  from public.friend_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Friend request not found';
  end if;
  if request_row.recipient_id <> p_recipient_id then
    raise exception 'Friend request recipient mismatch';
  end if;
  if request_row.status <> 'pending' then
    raise exception 'Friend request has already been handled';
  end if;

  update public.friend_requests
  set status = p_status::public.friend_request_status
  where id = p_request_id
  returning * into request_row;

  if p_status = 'accepted' then
    if request_row.sender_id < request_row.recipient_id then
      user_a := request_row.sender_id;
      user_b := request_row.recipient_id;
    else
      user_a := request_row.recipient_id;
      user_b := request_row.sender_id;
    end if;

    insert into public.friendships (user_a_id, user_b_id)
    values (user_a, user_b)
    on conflict (user_a_id, user_b_id) do nothing;
  end if;

  return to_jsonb(request_row);
end;
$$;

create or replace function public.block_profile(
  p_blocker_id uuid,
  p_blocked_id uuid
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_blocker_id = p_blocked_id then
    raise exception 'A profile cannot block itself';
  end if;

  insert into public.user_blocks (blocker_id, blocked_id)
  values (p_blocker_id, p_blocked_id)
  on conflict (blocker_id, blocked_id) do nothing;

  delete from public.friendships
  where (user_a_id = p_blocker_id and user_b_id = p_blocked_id)
     or (user_a_id = p_blocked_id and user_b_id = p_blocker_id);

  update public.friend_requests
  set status = 'cancelled'
  where status = 'pending'
    and (
      (sender_id = p_blocker_id and recipient_id = p_blocked_id)
      or (sender_id = p_blocked_id and recipient_id = p_blocker_id)
    );

  return jsonb_build_object('blockerId', p_blocker_id, 'blockedId', p_blocked_id);
end;
$$;

create or replace function public.review_report_transaction(
  p_admin_id uuid,
  p_report_id uuid,
  p_decision text,
  p_reason text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  report_row public.reports;
  action_value public.moderation_action_type;
  report_status public.report_status;
  decision_at timestamptz := now();
begin
  if p_decision not in ('dismiss', 'warn', 'suspend') then
    raise exception 'Unsupported moderation decision';
  end if;

  select * into report_row
  from public.reports
  where id = p_report_id
  for update;

  if not found then
    raise exception 'Report not found';
  end if;
  if report_row.status <> 'open' then
    raise exception 'Report has already been reviewed';
  end if;
  if report_row.reported_id = p_admin_id then
    raise exception 'An administrator cannot moderate their own account';
  end if;

  action_value := case p_decision
    when 'dismiss' then 'dismiss_report'::public.moderation_action_type
    when 'warn' then 'warn'::public.moderation_action_type
    else 'suspend'::public.moderation_action_type
  end;
  report_status := case when p_decision = 'dismiss'
    then 'dismissed'::public.report_status
    else 'reviewed'::public.report_status
  end;

  if p_decision = 'suspend' then
    update public.profiles
    set account_status = 'suspended', suspended_at = decision_at
    where id = report_row.reported_id;
  end if;

  insert into public.moderation_actions (admin_id, target_id, report_id, action, reason)
  values (p_admin_id, report_row.reported_id, report_row.id, action_value, p_reason);

  update public.reports
  set status = report_status, reviewed_by = p_admin_id, reviewed_at = decision_at
  where id = report_row.id;

  return jsonb_build_object(
    'id', report_row.id,
    'targetId', report_row.reported_id,
    'status', report_status,
    'decision', p_decision,
    'reviewedAt', decision_at
  );
end;
$$;

create or replace function public.moderate_profile_transaction(
  p_admin_id uuid,
  p_target_id uuid,
  p_action text,
  p_reason text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  changed_id uuid;
  changed_at timestamptz := now();
begin
  if p_admin_id = p_target_id then
    raise exception 'An administrator cannot moderate their own account';
  end if;
  if p_action not in ('suspend', 'restore') then
    raise exception 'Unsupported moderation action';
  end if;

  if p_action = 'suspend' then
    update public.profiles
    set account_status = 'suspended', suspended_at = changed_at
    where id = p_target_id and account_status = 'active'
    returning id into changed_id;
  else
    update public.profiles
    set account_status = 'active', suspended_at = null
    where id = p_target_id and account_status = 'suspended'
    returning id into changed_id;
  end if;

  if changed_id is null then
    raise exception 'Profile is not in the required account state';
  end if;

  insert into public.moderation_actions (admin_id, target_id, action, reason)
  values (p_admin_id, p_target_id, p_action::public.moderation_action_type, p_reason);

  return jsonb_build_object(
    'id', changed_id,
    'accountStatus', case when p_action = 'suspend' then 'suspended' else 'active' end,
    'changedAt', changed_at
  );
end;
$$;

revoke execute on function public.respond_to_friend_request(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.block_profile(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.review_report_transaction(uuid, uuid, text, text) from public, anon, authenticated;
revoke execute on function public.moderate_profile_transaction(uuid, uuid, text, text) from public, anon, authenticated;

grant execute on function public.respond_to_friend_request(uuid, uuid, text) to service_role;
grant execute on function public.block_profile(uuid, uuid) to service_role;
grant execute on function public.review_report_transaction(uuid, uuid, text, text) to service_role;
grant execute on function public.moderate_profile_transaction(uuid, uuid, text, text) to service_role;
