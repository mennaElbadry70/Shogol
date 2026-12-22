-- ALREADY APPLIED to the "shogol" Supabase project (migration name: notify_on_offer_status_change).
-- Kept here only so the change is in your own records / repo. Running it again is harmless.
--
-- Notifications for the rest of the offer life cycle.
-- Already existing: offers_notify_client (new offer -> the client).
-- Added here:
--   client accepts an offer      -> the freelancer
--   client rejects an offer      -> the freelancer (other wording when another freelancer was chosen)
--   freelancer delivers the work -> the client
--   client completes the request -> the freelancer
create or replace function public.notify_on_offer_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  req record;
  fname text;
begin
  select client_id, title, status into req from public.requests where id = new.request_id;
  if not found then
    return new;
  end if;

  if new.status = 'in_progress' and old.status = 'pending' then
    insert into public.notifications (user_id, kind, message, price, delivery_days, link_label, link_href)
    values (
      new.freelancer_id,
      'offer_accepted',
      'تم قبول عرضك على الطلب: ' || req.title,
      new.price,
      new.delivery_days,
      'عرض عروضي',
      '/freelancer/offers?tab=in_progress'
    );

  elsif new.status = 'rejected' and old.status = 'pending' then
    -- when the client accepted another offer, on_offer_status_change has already moved the request
    -- to in_progress before it rejects the others, so the request status tells the two cases apart
    insert into public.notifications (user_id, kind, message, link_label, link_href)
    values (
      new.freelancer_id,
      'offer_rejected',
      case
        when req.status = 'open' then 'تم رفض عرضك على الطلب: ' || req.title
        else 'تم اختيار مشتغل اخر لتنفيذ الطلب: ' || req.title
      end,
      'عرض الطلب',
      '/requests/' || new.request_id
    );

  elsif new.status = 'delivered' and old.status = 'in_progress' then
    select coalesce(nullif(full_name, ''), 'المشتغل') into fname from public.profiles where id = new.freelancer_id;
    insert into public.notifications (user_id, kind, message, price, delivery_days, link_label, link_href)
    values (
      req.client_id,
      'offer_delivered',
      fname || ' سلم العمل على طلبك: ' || req.title,
      new.price,
      new.delivery_days,
      'تأكيد استكمال الطلب',
      '/my-requests?tab=in_progress'
    );

  elsif new.status = 'completed' and old.status in ('in_progress', 'delivered') then
    insert into public.notifications (user_id, kind, message, link_label, link_href)
    values (
      new.freelancer_id,
      'offer_completed',
      'تم تأكيد استكمال الطلب: ' || req.title,
      'عرض عروضي',
      '/freelancer/offers?tab=completed'
    );
  end if;

  return new;
end;
$$;

revoke all on function public.notify_on_offer_status_change() from public, anon, authenticated;

drop trigger if exists offers_notify_status_change on public.offers;
create trigger offers_notify_status_change
after update of status on public.offers
for each row
when (old.status is distinct from new.status)
execute function public.notify_on_offer_status_change();

-- live updates for the bell in the header (Realtime respects RLS: a user only receives his own rows)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
