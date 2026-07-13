-- Server-only discovery query. Apply manually to the personal MeetSphere project.
create or replace function public.discover_profiles(
  p_current_user uuid,
  p_search text default null,
  p_native_language text default null,
  p_learning_language text default null,
  p_proficiency_level text default null,
  p_timezone text default null,
  p_location text default null,
  p_cursor timestamptz default null,
  p_limit integer default 24
)
returns table (
  profile jsonb,
  match_reason text,
  cursor_value timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  with current_profile as (
    select native_language_id, learning_language_id
    from public.profiles
    where id = p_current_user
  ), candidates as (
    select candidate.*
    from public.profiles candidate
    where candidate.id <> p_current_user
      and candidate.is_onboarded = true
      and candidate.account_status = 'active'
      and (p_cursor is null or candidate.created_at < p_cursor)
      and (
        nullif(trim(p_search), '') is null
        or lower(concat_ws(' ', candidate.full_name, candidate.username, candidate.location, candidate.bio))
          like '%' || lower(trim(p_search)) || '%'
      )
      and (
        nullif(trim(p_native_language), '') is null
        or exists (
          select 1 from public.languages native_language
          where native_language.id = candidate.native_language_id
            and lower(trim(p_native_language)) in (lower(native_language.name), lower(native_language.code))
        )
      )
      and (
        nullif(trim(p_learning_language), '') is null
        or exists (
          select 1 from public.languages learning_language
          where learning_language.id = candidate.learning_language_id
            and lower(trim(p_learning_language)) in (lower(learning_language.name), lower(learning_language.code))
        )
      )
      and (nullif(trim(p_proficiency_level), '') is null or candidate.proficiency_level = lower(trim(p_proficiency_level)))
      and (nullif(trim(p_timezone), '') is null or lower(candidate.timezone) = lower(trim(p_timezone)))
      and (nullif(trim(p_location), '') is null or lower(candidate.location) like '%' || lower(trim(p_location)) || '%')
      and not exists (
        select 1 from public.friendships friendship
        where (friendship.user_a_id = p_current_user and friendship.user_b_id = candidate.id)
           or (friendship.user_b_id = p_current_user and friendship.user_a_id = candidate.id)
      )
      and not exists (
        select 1 from public.user_blocks block
        where (block.blocker_id = p_current_user and block.blocked_id = candidate.id)
           or (block.blocked_id = p_current_user and block.blocker_id = candidate.id)
      )
    order by candidate.created_at desc
    limit least(greatest(coalesce(p_limit, 24), 1), 50) + 1
  )
  select
    to_jsonb(candidate) as profile,
    case
      when candidate.native_language_id = current_profile.learning_language_id
        and candidate.learning_language_id = current_profile.native_language_id
        then 'Mutual language exchange match'
      when candidate.native_language_id = current_profile.learning_language_id
        then 'Speaks a language you are learning'
      when candidate.learning_language_id = current_profile.native_language_id
        then 'Learning your native language'
      else 'Active language learner'
    end as match_reason,
    candidate.created_at as cursor_value
  from candidates candidate
  cross join current_profile
  order by candidate.created_at desc;
$$;

revoke execute on function public.discover_profiles(uuid, text, text, text, text, text, text, timestamptz, integer)
  from public, anon, authenticated;
grant execute on function public.discover_profiles(uuid, text, text, text, text, text, text, timestamptz, integer)
  to service_role;
