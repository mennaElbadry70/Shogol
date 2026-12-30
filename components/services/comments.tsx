"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/time-ago";

export type AdComment = {
  id: number;
  parent_id: number | null;
  body: string;
  created_at: string;
  user_id: string;
  name: string;
  avatar_url: string | null;
  job_title: string | null;
  role: string;
};

type Props = { adId: number; comments: AdComment[]; loggedIn: boolean };

function CommentForm({ adId, parentId, onDone }: { adId: number; parentId: number | null; onDone?: () => void }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    startTransition(async () => {
      const { error } = await createClient()
        .from("ad_comments")
        .insert({ ad_id: adId, parent_id: parentId, body: body.trim() });
      if (error) return setError("تعذر ارسال التعليق، حاول مرة اخرى");
      setBody("");
      setError("");
      router.refresh();
      onDone?.();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-1">
      <div className="flex rounded-lg border border-secondary-teal">
        <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} aria-label={parentId ? "الرد" : "التعليق"} placeholder="اكتب هنا" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" />
        <button disabled={pending || !body.trim()} className="cursor-pointer border-s border-secondary-teal px-5 text-sm text-secondary-teal disabled:opacity-50">
          ارسال
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </form>
  );
}

function Comment({ comment: c }: { comment: AdComment }) {
  const name = <span className="text-sm font-bold text-text-black">{c.name}</span>;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {c.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.avatar_url} alt="" className="size-10 rounded-md object-cover" />
        ) : (
          <User className="size-10 rounded-md bg-gray-100 p-2 text-gray-400" aria-hidden="true" />
        )}
        <div className="flex flex-col">
          {/* only freelancers have a public profile */}
          {c.role === "freelancer" ? <Link href={`/freelancers/${c.user_id}`}>{name}</Link> : name}
          {c.job_title && <span className="text-xs text-text-gray">{c.job_title}</span>}
        </div>
      </div>
      <p className="whitespace-pre-line break-words text-sm leading-7 text-text-gray">{c.body}</p>
      <p className="text-[11px] text-text-gray">{timeAgo(c.created_at)}</p>
    </div>
  );
}

export default function Comments({ adId, comments, loggedIn }: Props) {
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const top = comments.filter((c) => c.parent_id === null);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="sub-heading">التعليقات</h2>
      <div className="flex flex-col gap-4 rounded-lg bg-background-white p-5">
        {top.length === 0 && <p className="text-sm text-text-gray">لا توجد تعليقات بعد</p>}
        <ul className="flex flex-col divide-y divide-gray-100">
          {top.map((c) => {
            const replies = comments.filter((r) => r.parent_id === c.id);
            return (
              <li key={c.id} className="flex flex-col gap-3 py-4">
                <Comment comment={c} />
                {loggedIn && (
                  <button type="button" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="w-fit cursor-pointer text-xs font-bold text-secondary-teal">
                    اكتب الرد
                  </button>
                )}
                {(replies.length > 0 || replyTo === c.id) && (
                  <div className="flex flex-col gap-4 border-s-2 border-secondary-teal ps-4">
                    {replies.map((r) => <Comment key={r.id} comment={r} />)}
                    {replyTo === c.id && <CommentForm adId={adId} parentId={c.id} onDone={() => setReplyTo(null)} />}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {loggedIn ? (
          <CommentForm adId={adId} parentId={null} />
        ) : (
          <Link href={`/login?next=/services/${adId}`} className="text-sm text-secondary-teal">سجل الدخول لتكتب تعليقا</Link>
        )}
      </div>
    </section>
  );
}
