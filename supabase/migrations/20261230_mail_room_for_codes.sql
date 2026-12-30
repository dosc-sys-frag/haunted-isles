-- 30 December 2026. Invitations can use up to 40 of the day's 90 emails, so that there is always room for people to sign in.
-- This is the whole of mail_may_send as it now stands. Only the line marked "new" has changed.
create or replace function public.mail_may_send(p_kind text, p_to text, p_ip text, p_user uuid)
returns uuid language plpgsql security definer set search_path to '' as $function$
declare v uuid; n int;
begin
  perform pg_advisory_xact_lock(7731);
  select count(*) into n from public.mail_log where at > now() - interval '24 hours'; if n >= 90 then return null; end if;
  if p_kind = 'code' then
    select count(*) into n from public.mail_log where kind = 'code' and to_code = p_to and at > now() - interval '40 seconds'; if n >= 1 then return null; end if;
    select count(*) into n from public.mail_log where kind = 'code' and to_code = p_to and at > now() - interval '1 hour'; if n >= 5 then return null; end if;
    select count(*) into n from public.mail_log where kind = 'code' and ip_code = p_ip and at > now() - interval '1 hour'; if n >= 10 then return null; end if;
  else
    if exists (select 1 from public.mail_stop where to_code = p_to) then return null; end if;
    select count(*) into n from public.mail_log where kind = 'invite' and at > now() - interval '24 hours'; if n >= 40 then return null; end if; -- new
    select count(*) into n from public.mail_log where kind = 'invite' and user_id = p_user and at > now() - interval '24 hours'; if n >= 6 then return null; end if;
    select count(*) into n from public.mail_log where kind = 'invite' and to_code = p_to and at > now() - interval '24 hours'; if n >= 3 then return null; end if;
  end if;
  insert into public.mail_log (kind, to_code, ip_code, user_id) values (p_kind, p_to, p_ip, p_user) returning id into v;
  delete from public.mail_log where at < now() - interval '90 days';
  return v;
end $function$;
