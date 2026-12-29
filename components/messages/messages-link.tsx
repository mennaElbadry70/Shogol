"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { setOnline } from "@/lib/presence";

// header icon with a yellow dot while I have an unread message
export default function MessagesLink() {
  const [unread, setUnread] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    let channel: RealtimeChannel | null = null;
    let presence: RealtimeChannel | null = null;

    supabase.auth.getUser().then(({ data }) => {
      if (cancelled || !data.user) return;
      const me = data.user.id;
      async function refresh() {
        const { count } = await supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("recipient_id", me)
          .eq("is_read", false);
        if (!cancelled) setUnread(Boolean(count));
      }
      // the header is on every page, so this is where I announce that I am online
      const room = supabase.channel("online", { config: { presence: { key: me } } });
      presence = room;
      room
        .on("presence", { event: "sync" }, () => setOnline(Object.keys(room.presenceState())))
        .subscribe((status) => {
          if (status === "SUBSCRIBED") room.track({});
        });
      channel = supabase
        .channel(`unread:${me}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `recipient_id=eq.${me}` }, refresh)
        .subscribe(() => refresh()); // also catches up after a reconnect
    });

    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
      if (presence) supabase.removeChannel(presence);
      setOnline([]);
    };
  }, []);

  return (
    <Link href="/messages" aria-label={unread ? "الرسائل، لديك رسائل جديدة" : "الرسائل"} className="relative rounded-md bg-[#f3efef] px-2 py-1.5 text-secondary-teal">
      <MessageSquareText aria-hidden="true" />
      {unread && <span aria-hidden="true" className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-white bg-yellow-400" />}
    </Link>
  );
}
