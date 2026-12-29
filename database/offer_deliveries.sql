-- Applied to the "shogol" Supabase project (migration: create_offer_deliveries)
-- The delivery form: the freelancer inserts one row, and that moves the offer to "delivered".
create table public.offer_deliveries (
  offer_id bigint primary key references public.offers(id) on delete cascade,
  details text not null check (char_length(btrim(details)) between 10 and 5000),
  files jsonb not null default '[]' check (jsonb_typeof(files) = 'array' and jsonb_array_length(files) <= 5), -- [{name, path}]
  created_at timestamptz not null default now()
);
alter table public.offer_deliveries enable row level security;
revoke all on public.offer_deliveries from anon, authenticated;
grant select, insert on public.offer_deliveries to authenticated;

-- offers RLS already limits this to the freelancer and the request owner
create policy "read delivery of visible offers" on public.offer_deliveries for select to authenticated
  using (exists (select 1 from public.offers o where o.id = offer_id));
create policy "freelancer delivers own offer" on public.offer_deliveries for insert to authenticated
  with check (
    exists (select 1 from public.offers o
      where o.id = offer_id and o.freelancer_id = (select auth.uid()) and o.status = 'in_progress')
    and not exists (select 1 from jsonb_array_elements(files) f
      where not coalesce(starts_with(f->>'path', (select auth.uid())::text || '/' || offer_id || '/'), false))
  );

create function public.mark_offer_delivered() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.offers set status = 'delivered' where id = new.offer_id;
  return new;
end $$;
create trigger offer_deliveries_mark_delivered after insert on public.offer_deliveries
for each row execute function public.mark_offer_delivered();

-- no delivery without the form, and no completion before delivery
create or replace function public.on_offer_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'in_progress' and old.status = 'pending' then
    update public.requests set status = 'in_progress' where id = new.request_id and status = 'open';
    if not found then
      raise exception 'request already has an accepted offer';
    end if;
    update public.offers set status = 'rejected'
      where request_id = new.request_id and id <> new.id and status = 'pending';
  elsif new.status = 'delivered' then
    if not exists (select 1 from public.offer_deliveries d where d.offer_id = new.id) then
      raise exception 'delivery form is required';
    end if;
    new.delivered_at = now();
  elsif new.status = 'completed' then
    if old.status <> 'delivered' then
      raise exception 'the work was not delivered yet';
    end if;
    new.completed_at = now();
    update public.requests set status = 'closed' where id = new.request_id;
  end if;
  return new;
end $$;

-- private bucket, path: <freelancer id>/<offer id>/<random>.<ext>
insert into storage.buckets (id, name, public, file_size_limit) values ('delivery-files', 'delivery-files', false, 26214400);
create policy "delivery files upload" on storage.objects for insert to authenticated with check (
  bucket_id = 'delivery-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delivery files read" on storage.objects for select to authenticated using (
  bucket_id = 'delivery-files' and ((storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.offer_deliveries d
      where d.files @> jsonb_build_array(jsonb_build_object('path', objects.name)))));
-- only an upload that was never delivered can be removed
create policy "delivery files cleanup" on storage.objects for delete to authenticated using (
  bucket_id = 'delivery-files' and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.offer_deliveries d
    where d.files @> jsonb_build_array(jsonb_build_object('path', objects.name))));
