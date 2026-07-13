-- MeetSphere initial Supabase schema.
-- Apply this only to the personal Supabase project for this app.

create extension if not exists "pgcrypto" with schema extensions;

create type public.friend_request_status as enum (
  'pending',
  'accepted',
  'rejected',
  'cancelled'
);

create type public.report_status as enum (
  'open',
  'reviewed',
  'dismissed'
);

create type public.notification_type as enum (
  'friend_request_received',
  'friend_request_accepted',
  'friend_request_rejected',
  'friend_removed',
  'profile_reported'
);

create table public.languages (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  full_name text not null,
  bio text not null default '',
  location text not null default '',
  avatar_path text,
  native_language_id uuid references public.languages(id),
  learning_language_id uuid references public.languages(id),
  proficiency_level text not null default 'beginner'
    check (proficiency_level in ('beginner', 'intermediate', 'advanced', 'native')),
  is_onboarded boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_length check (char_length(username::text) between 3 and 30),
  constraint profiles_username_format check (username::text ~ '^[a-zA-Z0-9_]+$')
);

create table public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status public.friend_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friend_requests_not_self check (sender_id <> recipient_id)
);

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid not null references public.profiles(id) on delete cascade,
  user_b_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint friendships_ordered_pair check (user_a_id < user_b_id),
  constraint friendships_unique_pair unique (user_a_id, user_b_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type public.notification_type not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint user_blocks_not_self check (blocker_id <> blocked_id),
  constraint user_blocks_unique_pair unique (blocker_id, blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text not null default '',
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reports_not_self check (reporter_id <> reported_id),
  constraint reports_reason_length check (char_length(reason) between 3 and 80)
);

create unique index friend_requests_one_pending_pair_idx
  on public.friend_requests (least(sender_id, recipient_id), greatest(sender_id, recipient_id))
  where status = 'pending';

create unique index profiles_username_lower_idx
  on public.profiles (lower(username));

create index profiles_language_match_idx
  on public.profiles (native_language_id, learning_language_id)
  where is_onboarded = true;

create index friend_requests_recipient_status_idx
  on public.friend_requests (recipient_id, status, created_at desc);

create index friend_requests_sender_status_idx
  on public.friend_requests (sender_id, status, created_at desc);

create index friendships_user_a_idx on public.friendships (user_a_id);
create index friendships_user_b_idx on public.friendships (user_b_id);
create index notifications_recipient_created_idx on public.notifications (recipient_id, created_at desc);
create index notifications_unread_idx on public.notifications (recipient_id, read_at) where read_at is null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger friend_requests_set_updated_at
  before update on public.friend_requests
  for each row execute function public.set_updated_at();

create trigger reports_set_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

alter table public.languages enable row level security;
alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.notifications enable row level security;
alter table public.user_blocks enable row level security;
alter table public.reports enable row level security;

grant select on public.languages to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

grant select, insert, update on public.friend_requests to authenticated;
grant select, insert, update, delete on public.friend_requests to service_role;

grant select on public.friendships to authenticated;
grant select, insert, update, delete on public.friendships to service_role;

grant select, update (read_at) on public.notifications to authenticated;
grant select, insert, update, delete on public.notifications to service_role;

grant select, insert, delete on public.user_blocks to authenticated;
grant select, insert, update, delete on public.user_blocks to service_role;

grant select, insert on public.reports to authenticated;
grant select, insert, update, delete on public.reports to service_role;

create policy "Languages are readable"
  on public.languages for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can read onboarded profiles and their own profile"
  on public.profiles for select
  to authenticated
  using (is_onboarded = true or id = (select auth.uid()));

create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Users can read requests involving themselves"
  on public.friend_requests for select
  to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));

create policy "Users can send their own friend requests"
  on public.friend_requests for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and sender_id <> recipient_id
  );

create policy "Recipients can answer friend requests"
  on public.friend_requests for update
  to authenticated
  using (recipient_id = (select auth.uid()) and status = 'pending')
  with check (recipient_id = (select auth.uid()) and status in ('accepted', 'rejected'));

create policy "Senders can cancel pending friend requests"
  on public.friend_requests for update
  to authenticated
  using (sender_id = (select auth.uid()) and status = 'pending')
  with check (sender_id = (select auth.uid()) and status = 'cancelled');

create policy "Users can read their friendships"
  on public.friendships for select
  to authenticated
  using (user_a_id = (select auth.uid()) or user_b_id = (select auth.uid()));

create policy "Users can read their notifications"
  on public.notifications for select
  to authenticated
  using (recipient_id = (select auth.uid()));

create policy "Users can mark their notifications as read"
  on public.notifications for update
  to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

create policy "Users can read blocks they created"
  on public.user_blocks for select
  to authenticated
  using (blocker_id = (select auth.uid()));

create policy "Users can block other users"
  on public.user_blocks for insert
  to authenticated
  with check (blocker_id = (select auth.uid()) and blocker_id <> blocked_id);

create policy "Users can unblock users they blocked"
  on public.user_blocks for delete
  to authenticated
  using (blocker_id = (select auth.uid()));

create policy "Users can read their own reports"
  on public.reports for select
  to authenticated
  using (reporter_id = (select auth.uid()));

create policy "Users can report other users"
  on public.reports for insert
  to authenticated
  with check (reporter_id = (select auth.uid()) and reporter_id <> reported_id);
