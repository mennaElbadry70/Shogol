"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FileText, Paperclip, Search, Send, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { notifyNotificationsChanged } from "@/lib/notifications";
import { timeAgo } from "@/lib/time-ago";
import { useOnline } from "@/lib/presence";

type Chat = {
  id: string; // the other person's id
  name: string;
  avatar_url: string | null;
  role: "client" | "freelancer";
  last_body: string | null;
  last_at: string | null;
  unread: number;
};
type Message = {
  id: number;
  sender_id: string;
  recipient_id: string;
  body: string;
  file_path: string | null;
  file_name: string | null;
  created_at: string;
};

const MAX_FILE = 10 * 1024 * 1024; // same limit as the bucket

const roleLabel = { client: "مستخدم", freelancer: "مشتغل" };

// "الآن" / "40 دقيقة" for today, a date like 25-5-2022 for older messages
function chatTime(iso: string) {
  const date = new Date(iso);
  const age = Date.now() - date.getTime();
  if (age < 60_000) return "الآن";
  if (age < 86_400_000) return timeAgo(iso).replace("قبل ", "");
  return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
}

function Avatar({
  url,
  online,
  size = "size-11",
}: {
  url: string | null;
  online: boolean;
  size?: string;
}) {
  return (
    <span className={`relative block shrink-0 ${size}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-full rounded-md object-cover shadow-sm" />
      ) : (
        <User
          aria-hidden="true"
          className="size-full rounded-md bg-gray-100 p-2 text-gray-400"
        />
      )}
      {online && (
        <span
          role="img"
          aria-label="متصل الآن"
          className="absolute -bottom-0.5 -left-0.5 size-3 rounded-full border-2 border-white bg-notify-green"
        />
      )}
    </span>
  );
}

export default function Messages({
  me,
  partnerId,
}: {
  me: string;
  partnerId: string | null;
}) {
  const [chats, setChats] = useState<Chat[] | null>(null);
  const [search, setSearch] = useState("");
  // bumped on every change in my messages, the open thread reloads when it moves
  const [version, setVersion] = useState(0);
  const [myAvatar, setMyAvatar] = useState<string | null>(null);
  const online = useOnline();

  useEffect(() => {
    createClient()
      .from("profiles")
      .select("avatar_url")
      .eq("id", me)
      .single()
      .then(({ data }) => setMyAvatar(data?.avatar_url ?? null));
  }, [me]);

  const loadChats = useCallback(async () => {
    const { data } = await createClient().rpc("get_chats");
    if (data) setChats(data as Chat[]);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const changed = () => {
      loadChats();
      setVersion((v) => v + 1);
    };
    const table = { event: "*", schema: "public", table: "messages" } as const;
    const channel = supabase
      .channel(`chat:${me}`)
      .on(
        "postgres_changes",
        { ...table, filter: `recipient_id=eq.${me}` },
        changed,
      )
      // my own messages sent from another tab or phone
      .on(
        "postgres_changes",
        { ...table, filter: `sender_id=eq.${me}` },
        changed,
      )
      .subscribe(changed);
    loadChats();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [me, loadChats]);

  const shown = chats?.filter((c) => c.name.includes(search.trim()));

  const unreadTotal = chats?.reduce((sum, c) => sum + Number(c.unread), 0) ?? 0;

  return (
    <div className="wrapper grid items-start gap-3 lg:grid-cols-[21.5rem_1fr]">
      {/* on small screens: the list OR the open chat */}
      <aside
        className={`flex-col rounded-md bg-background-white lg:flex lg:h-182 ${partnerId ? "hidden" : "flex"}`}
      >
        <div className="flex flex-col gap-3 p-3">
          <div className="flex items-center justify-between">
            <h1 className="font-bold text-text-black">جميع الرسائل</h1>
            {unreadTotal > 0 && (
              <span className="rounded-md bg-secondary-teal px-2.5 py-0.5 text-xs text-white">
                {unreadTotal}
              </span>
            )}
          </div>
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث هنا"
              aria-label="ابحث في الرسائل"
              className="w-full rounded-md border border-gray-200 py-2 pe-9 ps-3 text-sm"
            />
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 -scale-x-100 text-secondary-teal"
            />
          </div>
        </div>
        <ul className="max-h-128 overflow-y-auto lg:max-h-none lg:flex-1">
          {shown?.map((c) => (
            <li key={c.id} className="border-b border-gray-100">
              <Link
                href={`/messages?with=${c.id}`}
                aria-current={c.id === partnerId ? "page" : undefined}
                className={`flex flex-col gap-3 border-s-3 px-3 py-4 ${c.id === partnerId ? "border-secondary-teal" : "border-transparent"}`}
              >
                <span className="flex items-start gap-3">
                  <Avatar url={c.avatar_url} online={online.has(c.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-text-black">
                      {c.name}
                    </span>
                    <span className="block text-xs text-text-gray">
                      {roleLabel[c.role]}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1 text-[11px] text-text-gray">
                    {c.last_at && <span>{chatTime(c.last_at)}</span>}
                    {c.unread > 0 && (
                      <span className="rounded-full bg-secondary-teal px-2 text-white">
                        {c.unread}
                      </span>
                    )}
                  </span>
                </span>
                {c.last_body && (
                  <span className="line-clamp-2 text-xs leading-5 text-text-gray">
                    {c.last_body}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        {chats?.length === 0 && (
          <p className="p-3 text-sm text-text-gray">لا توجد رسائل بعد</p>
        )}
      </aside>

      {partnerId ? (
        // key: switching chats starts clean, so messages and drafts never cross between people
        <Thread
          key={partnerId}
          me={me}
          partnerId={partnerId}
          version={version}
          myAvatar={myAvatar}
          online={online}
          onChange={loadChats}
        />
      ) : (
        <p className="hidden rounded-md bg-background-white p-10 text-center text-sm text-text-gray lg:block">
          اختر محادثة لعرض الرسائل
        </p>
      )}
    </div>
  );
}

function Thread({
  me,
  partnerId,
  version,
  myAvatar,
  online,
  onChange,
}: {
  me: string;
  partnerId: string;
  version: number;
  myAvatar: string | null;
  online: ReadonlySet<string>;
  onChange: () => void;
}) {
  // undefined = loading, null = I am not allowed to chat with this person
  const [partner, setPartner] = useState<Chat | null | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    createClient()
      .rpc("get_chats", { p_other: partnerId })
      .then(({ data }) => setPartner((data as Chat[] | null)?.[0] ?? null));
  }, [partnerId]);

  useEffect(() => {
    let stale = false;
    const supabase = createClient();
    async function load() {
      const { data } = await supabase
        .from("messages")
        .select(
          "id, sender_id, recipient_id, body, file_path, file_name, created_at",
        )
        // RLS already limits rows to mine, this picks the ones with this person
        .or(`sender_id.eq.${partnerId},recipient_id.eq.${partnerId}`)
        .order("id", { ascending: false })
        .limit(100);
      if (stale || !data) return; // an older answer must not overwrite a newer one
      setMessages((data as Message[]).reverse());
      const unread =
        document.visibilityState === "visible" &&
        data.some((m) => m.recipient_id === me);
      if (!unread) return;
      await supabase.rpc("read_conversation", { p_other: partnerId });
      notifyNotificationsChanged();
      onChange();
    }
    load();
    document.addEventListener("visibilitychange", load);
    return () => {
      stale = true;
      document.removeEventListener("visibilitychange", load);
    };
  }, [me, partnerId, version, onChange]);

  // scroll only the message box, not the whole page
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lastId]);

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // so the same file can be picked again
    if (!picked) return;
    if (picked.size > MAX_FILE)
      return setError("حجم الملف يجب ألا يزيد عن 10MB");
    setError("");
    setFile(picked);
  }

  // the bucket is private: ask for a link that works for one minute
  async function download(m: Message) {
    const { data } = await createClient()
      .storage.from("chat-files")
      .createSignedUrl(m.file_path!, 60, { download: m.file_name ?? true });
    if (data) window.location.assign(data.signedUrl);
    else setError("تعذر تحميل الملف");
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if ((!body && !file) || sending) return;
    setSending(true);
    setError("");
    const supabase = createClient();

    let path: string | null = null;
    if (file) {
      // random name in storage (Arabic names are not valid keys), the real name is saved in the message
      const ext = file.name.includes(".")
        ? file.name
            .split(".")
            .pop()!
            .replace(/[^a-z0-9]/gi, "")
        : "";
      path = `${me}/${partnerId}/${crypto.randomUUID()}${ext && `.${ext}`}`;
      const upload = await supabase.storage
        .from("chat-files")
        .upload(path, file);
      if (upload.error) {
        setSending(false);
        return setError("تعذر رفع الملف، حاول مرة اخرى");
      }
    }

    const { data, error } = await supabase.rpc("send_message", {
      p_to: partnerId,
      p_body: body,
      p_file_path: path,
      p_file_name: file?.name ?? null,
    });
    setSending(false);
    if (error && path) await supabase.storage.from("chat-files").remove([path]);
    if (error) return setError("تعذر ارسال الرسالة، حاول مرة اخرى");
    setDraft("");
    setFile(null);
    const sent = data as Message;
    setMessages((list) =>
      list.some((m) => m.id === sent.id) ? list : [...list, sent],
    );
    onChange();
  }

  if (partner === undefined)
    return (
      <p className="rounded-md bg-background-white p-10 text-center text-sm text-text-gray">
        جار التحميل...
      </p>
    );
  if (partner === null)
    return (
      <p className="rounded-md bg-background-white p-10 text-center text-sm text-text-gray">
        لا يمكنك مراسلة هذا المستخدم
      </p>
    );

  return (
    <section className="flex h-144 lg:h-182 min-w-0 flex-col rounded-md bg-background-white">
      <header className="flex items-center gap-3 border-b border-gray-100 px-3 py-5">
        <Link href="/messages" className="text-sm text-secondary-teal lg:hidden">
          رجوع
        </Link>
        <Avatar url={partner.avatar_url} online={online.has(partner.id)} size="size-12" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-4">
            <h2 className="truncate text-sm font-bold text-text-black">
              {partner.name}
            </h2>
            {messages.length > 0 && (
              <span className="shrink-0 text-[11px] text-text-gray">
                {chatTime(messages[messages.length - 1].created_at)}
              </span>
            )}
          </div>
          <p className="text-xs text-text-gray">{roleLabel[partner.role]}</p>
        </div>
        {partner.role === "freelancer" && (
          <Link
            href={`/freelancers/${partner.id}`}
            className="rounded-md bg-secondary-teal px-6 py-2.5 text-xs text-white"
          >
            الملف الشخصي
          </Link>
        )}
      </header>

      <div ref={box} className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {messages.map((m) => {
          const mine = m.sender_id === me;
          return (
            // RTL: their messages on the right, mine on the left, each avatar on the outer side
            <div
              key={m.id}
              className={`flex max-w-[85%] items-start gap-3 sm:max-w-[75%] ${mine ? "flex-row-reverse self-end" : "self-start"}`}
            >
              <Avatar
                url={mine ? myAvatar : partner.avatar_url}
                online={mine || online.has(partner.id)}
                size="size-9"
              />
              <div className="min-w-0">
                {m.body && (
                  <p className="whitespace-pre-wrap wrap-break-word rounded-md bg-secondary-teal/5 p-4 text-sm leading-6 text-text-black">
                    {m.body}
                  </p>
                )}
                {m.file_path && (
                  <button
                    type="button"
                    onClick={() => download(m)}
                    className="mt-1 flex max-w-full items-center gap-2 rounded-md border border-secondary-teal/40 p-3 text-sm text-secondary-teal"
                  >
                    <FileText aria-hidden="true" className="size-4 shrink-0" />
                    <bdi className="truncate">{m.file_name}</bdi>
                  </button>
                )}
                <p className="mt-1 text-[11px] text-text-gray">
                  {chatTime(m.created_at)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="px-3 text-xs text-red-500">
          {error}
        </p>
      )}
      {file && (
        <p className="flex items-center gap-2 px-3 py-1 text-xs text-text-gray">
          <bdi className="truncate">{file.name}</bdi>
          <button
            type="button"
            onClick={() => setFile(null)}
            disabled={sending}
            aria-label="إزالة الملف"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </p>
      )}
      <form
        onSubmit={send}
        className="m-4 flex items-center gap-2 rounded-md border border-gray-300 p-3 focus-within:border-secondary-teal"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          placeholder="ارسال رسالة ...."
          aria-label="نص الرسالة"
          className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none"
        />
        <label className="flex h-10 cursor-pointer items-center rounded-md px-2 text-supporting-blue focus-within:outline-2 focus-within:outline-secondary-teal">
          <Paperclip aria-hidden="true" className="size-5" />
          <span className="sr-only">إرفاق ملف</span>
          <input
            type="file"
            className="sr-only"
            onChange={pickFile}
            disabled={sending}
          />
        </label>
        <button
          type="submit"
          disabled={sending || (!draft.trim() && !file)}
          aria-label="ارسال"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary-teal text-white"
        >
          <Send aria-hidden="true" className="size-5" />
        </button>
      </form>
    </section>
  );
}
