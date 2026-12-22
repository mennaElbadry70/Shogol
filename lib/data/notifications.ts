import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppNotification } from "@/types/notification";

export const NOTIFICATIONS_PAGE_SIZE = 15;

// my notifications, newest first (RLS only returns the rows of the logged-in user).
// "unread" is the total number of unread ones, not only the ones on this page.
export async function getNotifications(page: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const from = (page - 1) * NOTIFICATIONS_PAGE_SIZE;

  const [list, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, message, price, delivery_days, link_label, link_href, is_read, created_at", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + NOTIFICATIONS_PAGE_SIZE - 1),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
  ]);
  if (list.error) throw new Error("تعذر تحميل الاشعارات");

  const notifications: AppNotification[] = (list.data ?? []).map((n) => ({
    id: n.id as number,
    message: n.message as string,
    price: n.price === null ? null : Number(n.price),
    deliveryDays: (n.delivery_days as number | null) ?? null,
    linkLabel: (n.link_label as string | null) ?? null,
    linkHref: (n.link_href as string | null) ?? null,
    isRead: n.is_read as boolean,
    createdAt: n.created_at as string,
  }));

  return {
    notifications,
    unread: unread.count ?? 0,
    totalPages: Math.max(1, Math.ceil((list.count ?? 0) / NOTIFICATIONS_PAGE_SIZE)),
  };
}
