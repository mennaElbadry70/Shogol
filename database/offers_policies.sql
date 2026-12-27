-- ALREADY APPLIED to the "shogol" Supabase project. Kept here as a record for the repo.

-- 1) Fix: infinite recursion detected in policy for relation "offers"
create or replace function public.has_offered_on(rid bigint)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.offers o
    where o.request_id = rid and o.freelancer_id = (select auth.uid())
  );
$$;

revoke all on function public.has_offered_on(bigint) from public, anon;
grant execute on function public.has_offered_on(bigint) to authenticated;

alter policy "freelancer reads requests they offered on" on public.requests
  using (public.has_offered_on(id));

-- 2) Security: logged-in users can only change offers.status (not price, delivery_days, message...)
revoke update on public.offers from anon, authenticated;
grant update (status) on public.offers to authenticated;
