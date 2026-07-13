-- MeetSphere public-beta product foundation.
-- Apply manually only to the personal Supabase project created for MeetSphere.

create type public.account_status as enum ('active', 'suspended');
create type public.practice_session_status as enum ('planned', 'active', 'completed', 'cancelled');
create type public.moderation_action_type as enum ('warn', 'suspend', 'restore', 'dismiss_report');

alter type public.notification_type add value if not exists 'practice_session_created';
alter type public.notification_type add value if not exists 'practice_session_started';
alter type public.notification_type add value if not exists 'call_started';
alter type public.notification_type add value if not exists 'account_warning';

alter table public.profiles
  add column timezone text not null default 'UTC',
  add column learning_goals text[] not null default '{}'::text[],
  add column practice_preferences jsonb not null default '{}'::jsonb,
  add column account_status public.account_status not null default 'active',
  add column suspended_at timestamptz;

alter table public.profiles
  add constraint profiles_timezone_length check (char_length(timezone) between 2 and 64),
  add constraint profiles_learning_goals_count check (cardinality(learning_goals) <= 8),
  add constraint profiles_practice_preferences_object check (jsonb_typeof(practice_preferences) = 'object');

create table public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  connection_requests boolean not null default true,
  connection_updates boolean not null default true,
  practice_sessions boolean not null default true,
  calls boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  partner_id uuid not null references public.profiles(id) on delete cascade,
  language_id uuid not null references public.languages(id),
  stream_channel_id text not null,
  topic text not null,
  prompt text not null default '',
  duration_minutes smallint not null,
  status public.practice_session_status not null default 'planned',
  planned_for timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint practice_sessions_not_self check (host_id <> partner_id),
  constraint practice_sessions_duration check (duration_minutes in (15, 25, 45)),
  constraint practice_sessions_topic_length check (char_length(topic) between 3 and 120),
  constraint practice_sessions_prompt_length check (char_length(prompt) <= 500),
  constraint practice_sessions_time_order check (ended_at is null or started_at is null or ended_at >= started_at)
);

create table public.practice_session_notes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.practice_sessions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  vocabulary text not null default '',
  reflection text not null default '',
  rating smallint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint practice_session_notes_one_per_author unique (session_id, author_id),
  constraint practice_session_notes_vocabulary_length check (char_length(vocabulary) <= 4000),
  constraint practice_session_notes_reflection_length check (char_length(reflection) <= 2000),
  constraint practice_session_notes_rating check (rating is null or rating between 1 and 5)
);

alter table public.reports
  add column reviewed_by uuid references public.profiles(id) on delete set null,
  add column reviewed_at timestamptz;

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id) on delete restrict,
  target_id uuid not null references public.profiles(id) on delete cascade,
  report_id uuid references public.reports(id) on delete set null,
  action public.moderation_action_type not null,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint moderation_actions_not_self check (admin_id <> target_id),
  constraint moderation_actions_reason_length check (char_length(reason) between 10 and 1000)
);

create index profiles_account_status_created_idx
  on public.profiles (account_status, created_at desc)
  where is_onboarded = true;
create index practice_sessions_host_created_idx on public.practice_sessions (host_id, created_at desc);
create index practice_sessions_partner_created_idx on public.practice_sessions (partner_id, created_at desc);
create index practice_sessions_language_idx on public.practice_sessions (language_id);
create index practice_sessions_channel_idx on public.practice_sessions (stream_channel_id, created_at desc);
create index practice_session_notes_author_idx on public.practice_session_notes (author_id, updated_at desc);
create index reports_reviewed_by_idx on public.reports (reviewed_by) where reviewed_by is not null;
create index moderation_actions_admin_idx on public.moderation_actions (admin_id, created_at desc);
create index moderation_actions_target_idx on public.moderation_actions (target_id, created_at desc);
create index moderation_actions_report_idx on public.moderation_actions (report_id) where report_id is not null;

create trigger notification_preferences_set_updated_at
  before update on public.notification_preferences
  for each row execute function public.set_updated_at();
create trigger practice_sessions_set_updated_at
  before update on public.practice_sessions
  for each row execute function public.set_updated_at();
create trigger practice_session_notes_set_updated_at
  before update on public.practice_session_notes
  for each row execute function public.set_updated_at();

alter table public.notification_preferences enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.practice_session_notes enable row level security;
alter table public.moderation_actions enable row level security;

grant select, insert, update on public.notification_preferences to authenticated;
grant select on public.practice_sessions to authenticated;
grant select, insert, update on public.practice_session_notes to authenticated;
grant select on public.moderation_actions to authenticated;

grant select, insert, update, delete on public.notification_preferences to service_role;
grant select, insert, update, delete on public.practice_sessions to service_role;
grant select, insert, update, delete on public.practice_session_notes to service_role;
grant select, insert, update, delete on public.moderation_actions to service_role;

drop policy if exists "Authenticated users can read onboarded profiles and their own profile" on public.profiles;
create policy "Users can read active onboarded profiles and their own profile"
  on public.profiles for select
  to authenticated
  using (
    id = (select auth.uid())
    or (is_onboarded = true and account_status = 'active')
    or coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

create policy "Users manage their notification preferences"
  on public.notification_preferences for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Participants read their practice sessions"
  on public.practice_sessions for select
  to authenticated
  using (host_id = (select auth.uid()) or partner_id = (select auth.uid()));

create policy "Participants read only their private practice notes"
  on public.practice_session_notes for select
  to authenticated
  using (author_id = (select auth.uid()));

create policy "Participants create only their private practice notes"
  on public.practice_session_notes for insert
  to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.practice_sessions session
      where session.id = session_id
        and (session.host_id = (select auth.uid()) or session.partner_id = (select auth.uid()))
    )
  );

create policy "Participants update only their private practice notes"
  on public.practice_session_notes for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "Admins read moderation actions"
  on public.moderation_actions for select
  to authenticated
  using (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin');

create policy "Admins read all reports"
  on public.reports for select
  to authenticated
  using (
    reporter_id = (select auth.uid())
    or coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin'
  );

create policy "Admins update reports"
  on public.reports for update
  to authenticated
  using (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin')
  with check (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin');

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
