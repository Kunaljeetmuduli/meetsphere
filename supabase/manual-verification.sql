-- Optional verification queries to run after applying the migrations manually.
-- These queries only inspect schema/policy state.

select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'languages',
    'profiles',
    'friend_requests',
    'friendships',
    'notifications',
    'user_blocks',
    'reports',
    'notification_preferences',
    'practice_sessions',
    'practice_session_notes',
    'moderation_actions'
  )
order by tablename;

select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

select
  id,
  public,
  file_size_limit,
  allowed_mime_types
from storage.buckets
where id = 'avatars';

select code, name
from public.languages
order by name;

select pubname, schemaname, tablename
from pg_publication_tables
where pubname = 'supabase_realtime'
  and schemaname = 'public'
  and tablename = 'notifications';

select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
  and column_name in ('timezone', 'learning_goals', 'practice_preferences', 'account_status')
order by column_name;

select
  routine_schema,
  routine_name,
  security_type
from information_schema.routines
where routine_schema = 'public'
  and routine_name = 'discover_profiles';

select
  grantee,
  privilege_type
from information_schema.routine_privileges
where specific_schema = 'public'
  and routine_name = 'discover_profiles'
order by grantee;

select
  grantee,
  table_name,
  string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('authenticated', 'service_role')
group by grantee, table_name
order by table_name, grantee;

select
  routine_name,
  grantee,
  privilege_type
from information_schema.routine_privileges
where specific_schema = 'public'
  and routine_name in (
    'respond_to_friend_request',
    'block_profile',
    'review_report_transaction',
    'moderate_profile_transaction'
  )
order by routine_name, grantee;

select
  tc.constraint_name,
  kcu.column_name,
  rc.delete_rule
from information_schema.table_constraints tc
join information_schema.key_column_usage kcu
  on tc.constraint_name = kcu.constraint_name
  and tc.constraint_schema = kcu.constraint_schema
join information_schema.referential_constraints rc
  on tc.constraint_name = rc.constraint_name
  and tc.constraint_schema = rc.constraint_schema
where tc.table_schema = 'public'
  and tc.table_name = 'moderation_actions'
  and kcu.column_name in ('admin_id', 'target_id')
order by kcu.column_name;
