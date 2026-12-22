"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { notifyNotificationsChanged } from "@/lib/notifications";

type Props = { id: number; href: string; label: string; unread: boolean };

// the link of a notification: opening it also marks the notification as read
// (RLS lets a user update only his own rows)
export default function NotificationLink({ id, href, label, unread }: Props) {
  async function markRead() {
    if (!unread) return;
    const { error } = await createClient().from("notifications").update({ is_read: true }).eq("id", id);
    if (!error) notifyNotificationsChanged();
  }

  return (
    <Link
      href={href}
      onClick={markRead}
      className="flex shrink-0 items-center gap-1 text-xs text-secondary-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
    >
      <ChevronLeft className="size-3.5" aria-hidden="true" />
      {label}
    </Link>
  );
}
