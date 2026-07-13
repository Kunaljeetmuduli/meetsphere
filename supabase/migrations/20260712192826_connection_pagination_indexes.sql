create index if not exists friendships_user_a_created_idx
  on public.friendships (user_a_id, created_at desc);

create index if not exists friendships_user_b_created_idx
  on public.friendships (user_b_id, created_at desc);
