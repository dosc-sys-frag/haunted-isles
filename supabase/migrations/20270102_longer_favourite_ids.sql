-- "glimpse" and a long ghost's id came to more than 24 letters, and one refused row stopped everything else on that phone being sent (James, 2 January 2027, 13:24)
alter table public.favourites drop constraint favourites_place_id_check, add constraint favourites_place_id_check check (place_id ~ '^[a-z0-9]{1,40}$');
