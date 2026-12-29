"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { NOTIFICATIONS_EVENT } from "@/lib/notifications";

// the bell in the header: a link to /notifications with the number of unread notifications.
// The number is refreshed when: the page loads, a notification arrives (Realtime), the user reads one
// (window event), the tab gets the focus back, and once a minute as a safety net.
export default function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    let userId: string | null = null;
    let channel: RealtimeChannel | null = null;

    async function refresh() {
      if (!userId) return;
      const { count: unread } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false);
      if (!cancelled) setCount(unread ?? 0);
    }

    supabase.auth.getUser().then(({ data }) => {
      if (cancelled || !data.user) return;
      userId = data.user.id;
      refresh();

      // new rows (and reads from another tab) arrive here at once; RLS means only my own rows
      channel = supabase
        .channel(`notifications:${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${userId}`,
          },
          () => refresh(),
        )
        .subscribe();
    });

    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener(NOTIFICATIONS_EVENT, refresh);
    document.addEventListener("visibilitychange", onVisible);
    const timer = setInterval(onVisible, 60_000);

    return () => {
      cancelled = true;
      window.removeEventListener(NOTIFICATIONS_EVENT, refresh);
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(timer);
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `الإشعارات، ${count} غير مقروء` : "الإشعارات"}
      className="relative rounded-md bg-[#f3efef] px-2 py-1.5 text-secondary-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
    >
      <BellRing aria-hidden="true" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-yellow-400 px-1 text-[10px] font-bold leading-none text-white"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
