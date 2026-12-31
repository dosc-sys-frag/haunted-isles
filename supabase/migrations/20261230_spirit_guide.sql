-- 30 December 2026. Applied to the-haunted-isles (oyshorvqybvrrwtydket) the same day.
-- The spirit guide that somebody looks after in Second sight, one for each account. js/account.js reads it and writes it.
create table public.guide (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 20000),
  updated_at timestamptz not null default now()
);
alter table public.guide enable row level security;
create policy "own guide" on public.guide for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.guide from anon;
grant select, insert, update, delete on public.guide to authenticated;
