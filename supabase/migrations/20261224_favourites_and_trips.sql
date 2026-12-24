-- The Haunted Isles: what a signed-in person keeps. Each person sees only their own rows.
create table public.favourites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  place_id text not null check (place_id ~ '^[a-z0-9]{1,24}$'),
  kept boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, place_id)
);
create table public.trips (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  k text not null check (k ~ '^[a-z0-9]{6,24}$'),
  name text not null default '' check (char_length(name) <= 60),
  trip_date date,
  who text not null default '' check (char_length(who) <= 60),
  stops text[] not null default '{}' check (cardinality(stops) <= 24),
  gone boolean not null default false,
  share_id uuid not null default gen_random_uuid() unique,
  updated_at timestamptz not null default now(),
  primary key (user_id, k)
);
alter table public.favourites enable row level security;
alter table public.trips enable row level security;
create policy "own favourites" on public.favourites for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own trips" on public.trips for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.favourites, public.trips from anon;
create function public.trip_by_link(link uuid) returns table (name text, trip_date date, who text, stops text[])
language sql stable security definer set search_path = '' as $$
  select t.name, t.trip_date, t.who, t.stops from public.trips t where t.share_id = link and not t.gone;
$$;
revoke all on function public.trip_by_link(uuid) from public;
grant execute on function public.trip_by_link(uuid) to anon, authenticated;
create function public.delete_me() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
