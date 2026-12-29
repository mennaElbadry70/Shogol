-- Already applied to the "shogol" Supabase project (migration: create_messages)
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  freelancer_id uuid not null references public.profiles(id) on delete cascade,
  unique (client_id, freelancer_id)
);
create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.messages (conversation_id, id);
create index on public.messages (recipient_id) where not is_read;
create index on public.messages (sender_id);
create index on public.conversations (freelancer_id);

-- users can only READ their own rows; every write goes through the functions below
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
revoke insert, update, delete on public.conversations, public.messages from anon, authenticated;
create policy "read own conversations" on public.conversations for select to authenticated
  using ((select auth.uid()) in (client_id, freelancer_id));
create policy "read own messages" on public.messages for select to authenticated
  using ((select auth.uid()) in (sender_id, recipient_id));

-- only a client can START a conversation; a freelancer can only reply in an existing one
create function public.send_message(p_to uuid, p_body text) returns public.messages
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid(); my_role text; their_role text;
  conv uuid; msg public.messages; my_name text;
begin
  select role, coalesce(nullif(company_name,''), nullif(full_name,''), 'مستخدم')
    into my_role, my_name from public.profiles where id = me;
  select role into their_role from public.profiles where id = p_to;
  if my_role = 'client' and their_role = 'freelancer' then
    insert into public.conversations (client_id, freelancer_id) values (me, p_to)
    on conflict (client_id, freelancer_id) do update set client_id = excluded.client_id
    returning id into conv;
  else
    select id into conv from public.conversations where freelancer_id = me and client_id = p_to;
  end if;
  if conv is null then raise exception 'not allowed'; end if;

  insert into public.messages (conversation_id, sender_id, recipient_id, body)
  values (conv, me, p_to, btrim(p_body)) returning * into msg;

  -- one unread notification per sender, refreshed instead of piling up
  update public.notifications set created_at = now()
   where user_id = p_to and kind = 'message' and not is_read and link_href = '/messages?with=' || me;
  if not found then
    insert into public.notifications (user_id, kind, message, link_label, link_href)
    values (p_to, 'message', 'رسالة جديدة من ' || my_name, 'عرض الرسالة', '/messages?with=' || me);
  end if;
  return msg;
end $$;

create function public.read_conversation(p_other uuid) returns void
language sql security definer set search_path = '' as $$
  update public.messages set is_read = true
   where recipient_id = auth.uid() and sender_id = p_other and not is_read;
  update public.notifications set is_read = true
   where user_id = auth.uid() and kind = 'message' and not is_read and link_href = '/messages?with=' || p_other;
$$;

-- profiles are private, so this returns only the public bits of people I may chat with.
-- p_other = null: my conversations; otherwise that one person (even before the first message)
create function public.get_chats(p_other uuid default null)
returns table (id uuid, name text, avatar_url text, role text, last_body text, last_at timestamptz, unread bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, coalesce(nullif(p.company_name,''), nullif(p.full_name,''), 'مستخدم'), p.avatar_url, p.role,
    m.body, m.created_at,
    (select count(*) from public.messages u where u.sender_id = p.id and u.recipient_id = auth.uid() and not u.is_read)
  from public.profiles p
  left join public.conversations c
    on (c.client_id = auth.uid() and c.freelancer_id = p.id) or (c.freelancer_id = auth.uid() and c.client_id = p.id)
  left join lateral (select body, created_at from public.messages where conversation_id = c.id order by messages.id desc limit 1) m on true
  where auth.uid() is not null and p.id <> auth.uid() and (
    (p_other is null and c.id is not null) or
    (p.id = p_other and (c.id is not null or (p.role = 'freelancer'
       and exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'client')))))
  order by m.created_at desc nulls last;
$$;

revoke all on function public.send_message(uuid, text), public.read_conversation(uuid), public.get_chats(uuid) from public, anon;
grant execute on function public.send_message(uuid, text), public.read_conversation(uuid), public.get_chats(uuid) to authenticated;
alter publication supabase_realtime add table public.messages;
