-- 30 December 2026. Warns the ferryman's address when the day's emails are running out (James, 18:17). Each kind of warning goes at most once in 24 hours.
-- soon: 60 of the day's 90 have gone. full: all 90. invites: the 40 for invitations have gone. test: sent once, the next time that anybody asks for a code, while its "at" is empty.
create table if not exists public.mail_warned (kind text primary key check (kind in ('soon','full','invites','test')), at timestamptz);
alter table public.mail_warned enable row level security;
revoke all on public.mail_warned from anon, authenticated;
grant select, insert, update, delete on public.mail_warned to service_role;
insert into public.mail_warned (kind, at) values ('test', null) on conflict (kind) do nothing;

create or replace function public.mail_warning()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare n int; v int; w text; since timestamptz := now() - interval '24 hours';
begin
  perform pg_advisory_xact_lock(7731);
  select count(*), count(*) filter (where kind = 'invite') into n, v from public.mail_log where at > since;
  if exists (select 1 from public.mail_warned where kind = 'test' and at is null) then w := 'test';
  elsif n >= 90 and not exists (select 1 from public.mail_warned where kind = 'full' and at > since) then w := 'full';
  elsif n >= 60 and not exists (select 1 from public.mail_warned where kind in ('soon', 'full') and at > since) then w := 'soon';
  elsif v >= 40 and not exists (select 1 from public.mail_warned where kind = 'invites' and at > since) then w := 'invites';
  else return null; end if;
  insert into public.mail_warned (kind, at) values (w, now()) on conflict (kind) do update set at = now();
  return jsonb_build_object('kind', w, 'all', n, 'invites', v);
end $function$;
revoke all on function public.mail_warning() from public, anon, authenticated;
grant execute on function public.mail_warning() to service_role;
