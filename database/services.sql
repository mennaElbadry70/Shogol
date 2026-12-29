-- run once in Supabase > SQL Editor
-- a "service" is a row of the existing ads table

-- extra pictures / files of a service (image_url stays the cover)
alter table public.ads add column if not exists images text[] not null default '{}';

create table if not exists public.favorite_services (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ad_id bigint not null references public.ads (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, ad_id)
);
alter table public.favorite_services enable row level security;
drop policy if exists "user manages own favorites" on public.favorite_services;
create policy "user manages own favorites" on public.favorite_services
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
grant select, insert, delete on public.favorite_services to authenticated;
