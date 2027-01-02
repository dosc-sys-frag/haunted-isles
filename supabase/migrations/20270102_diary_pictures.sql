-- The pictures in the ghost diary go with the account (James, 2 January 2027, 13:24). The files are in a private bucket, each person's in a folder of their own, and the diary's row has the list of them, in order. Null means that nobody has sent any yet.
alter table public.diary add column if not exists pics text[] check (pics is null or (cardinality(pics) <= 24 and array_to_string(pics, '') ~ '^[0-9a-f]*$'));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('diary', 'diary', false, 2097152, '{image/jpeg}') on conflict (id) do nothing;
-- how many they have already. A limit for each person, so that nobody can fill the gigabyte that there is
create or replace function public.diary_pictures() returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects where bucket_id = 'diary' and (storage.foldername(name))[1] = (select auth.uid())::text;
$$;
revoke all on function public.diary_pictures() from public, anon;
grant execute on function public.diary_pictures() to authenticated;
create policy "diary pictures: see your own" on storage.objects for select to authenticated using (bucket_id = 'diary' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "diary pictures: add your own" on storage.objects for insert to authenticated with check (bucket_id = 'diary' and (storage.foldername(name))[1] = (select auth.uid())::text and public.diary_pictures() < 300);
create policy "diary pictures: take off your own" on storage.objects for delete to authenticated using (bucket_id = 'diary' and (storage.foldername(name))[1] = (select auth.uid())::text);
