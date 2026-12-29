-- Run after messages.sql (applied as migration: add_message_files)
alter table public.messages add column file_path text, add column file_name text;
alter table public.messages drop constraint messages_body_check;
alter table public.messages add constraint messages_body_check
  check (char_length(body) <= 2000 and (body <> '' or file_path is not null));

-- private bucket, path: <sender id>/<recipient id>/<random>.<ext>
insert into storage.buckets (id, name, public, file_size_limit) values ('chat-files', 'chat-files', false, 10485760);

create policy "chat files upload" on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-files' and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.get_chats(((storage.foldername(name))[2])::uuid)));
create policy "chat files read" on storage.objects for select to authenticated using (
  bucket_id = 'chat-files' and (select auth.uid())::text in ((storage.foldername(name))[1], (storage.foldername(name))[2]));
-- only an upload whose message failed can be removed, sent files stay
create policy "chat files cleanup" on storage.objects for delete to authenticated using (
  bucket_id = 'chat-files' and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (select 1 from public.messages m where m.file_path = objects.name));

drop function public.send_message(uuid, text);
create function public.send_message(p_to uuid, p_body text, p_file_path text default null, p_file_name text default null)
returns public.messages language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid(); my_role text; their_role text;
  conv uuid; msg public.messages; my_name text;
begin
  -- the file must be one I uploaded for this person
  if p_file_path is not null and not (
    starts_with(p_file_path, me || '/' || p_to || '/')
    and exists (select 1 from storage.objects where bucket_id = 'chat-files' and name = p_file_path)
  ) then raise exception 'bad file'; end if;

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

  insert into public.messages (conversation_id, sender_id, recipient_id, body, file_path, file_name)
  values (conv, me, p_to, btrim(p_body), p_file_path,
    case when p_file_path is not null then left(coalesce(p_file_name, 'ملف'), 200) end)
  returning * into msg;

  update public.notifications set created_at = now()
   where user_id = p_to and kind = 'message' and not is_read and link_href = '/messages?with=' || me;
  if not found then
    insert into public.notifications (user_id, kind, message, link_label, link_href)
    values (p_to, 'message', 'رسالة جديدة من ' || my_name, 'عرض الرسالة', '/messages?with=' || me);
  end if;
  return msg;
end $$;
revoke all on function public.send_message(uuid, text, text, text) from public, anon;
grant execute on function public.send_message(uuid, text, text, text) to authenticated;

-- a file without text shows its name in the conversations list
create or replace function public.get_chats(p_other uuid default null)
returns table (id uuid, name text, avatar_url text, role text, last_body text, last_at timestamptz, unread bigint)
language sql stable security definer set search_path = '' as $$
  select p.id, coalesce(nullif(p.company_name,''), nullif(p.full_name,''), 'مستخدم'), p.avatar_url, p.role,
    coalesce(nullif(m.body, ''), '📎 ' || m.file_name), m.created_at,
    (select count(*) from public.messages u where u.sender_id = p.id and u.recipient_id = auth.uid() and not u.is_read)
  from public.profiles p
  left join public.conversations c
    on (c.client_id = auth.uid() and c.freelancer_id = p.id) or (c.freelancer_id = auth.uid() and c.client_id = p.id)
  left join lateral (select body, file_name, created_at from public.messages where conversation_id = c.id order by messages.id desc limit 1) m on true
  where auth.uid() is not null and p.id <> auth.uid() and (
    (p_other is null and c.id is not null) or
    (p.id = p_other and (c.id is not null or (p.role = 'freelancer'
       and exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'client')))))
  order by m.created_at desc nulls last;
$$;
