-- 27 December 2026. Applied to the-haunted-isles (oyshorvqybvrrwtydket) the same day.

-- News by email: whether somebody has asked for it, and a record of each time they said yes or no.
-- js/account.js changes a row and then adds one, never both at once, so that the record isn't written twice.
create table public.news (
  user_id uuid primary key references auth.users(id) on delete cascade,
  wants boolean not null default false,
  county text not null default '' check (char_length(county) <= 60),
  wording text not null default '' check (char_length(wording) <= 300),
  agreed_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.news enable row level security;
create policy "news: read your own" on public.news for select to authenticated using ((select auth.uid()) = user_id);
create policy "news: add your own" on public.news for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "news: change your own" on public.news for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.news_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  wants boolean not null,
  county text not null default '',
  wording text not null default '',
  at timestamptz not null default now()
);
alter table public.news_log enable row level security;

create function public.news_keep() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  new.updated_at := now();
  if new.wants and (tg_op = 'INSERT' or not old.wants) then new.agreed_at := now(); end if;
  if tg_op = 'INSERT' or new.wants is distinct from old.wants or new.county is distinct from old.county then
    insert into public.news_log (user_id, wants, county, wording) values (new.user_id, new.wants, new.county, new.wording);
  end if;
  return new;
end $$;
revoke all on function public.news_keep() from public, anon, authenticated;
create trigger news_keep before insert or update on public.news for each row execute function public.news_keep();

-- What people send to the ferryman. Nobody but the sender can read it through the site.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry text not null check (char_length(entry) <= 60),
  words text not null check (char_length(words) between 1 and 20000),
  name text not null default '' check (char_length(name) <= 80),
  may_show boolean not null default false,
  pictures int not null default 0,
  sent_at timestamptz not null default now()
);
create index reports_user on public.reports (user_id, sent_at desc);
alter table public.reports enable row level security;

create function public.reports_today() returns int language sql stable security definer set search_path to '' as $$
  select count(*)::int from public.reports where user_id = (select auth.uid()) and sent_at > now() - interval '1 day';
$$;
revoke all on function public.reports_today() from public, anon;
grant execute on function public.reports_today() to authenticated;

create policy "reports: read your own" on public.reports for select to authenticated using ((select auth.uid()) = user_id);
create policy "reports: send your own, five a day" on public.reports for insert to authenticated with check ((select auth.uid()) = user_id and public.reports_today() < 5);

-- 28 December 2026: when a report was passed on to the ferryman's own address by email. Empty means that it hasn't been yet.
alter table public.reports add column told timestamptz;
