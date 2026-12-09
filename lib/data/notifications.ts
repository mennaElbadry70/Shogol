import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppNotification } from "@/types/notification";

export async function getNotifications(): Promise<AppNotification[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("notifications")
    .select("id, message, price, delivery_days, link_label, link_href, is_read, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("تعذر تحميل الاشعارات");

  return (data ?? []).map((n) => ({
    id: n.id as number,
    message: n.message as string,
    price: n.price === null ? null : Number(n.price),
    deliveryDays: (n.delivery_days as number | null) ?? null,
    linkLabel: (n.link_label as string | null) ?? null,
    linkHref: (n.link_href as string | null) ?? null,
    isRead: n.is_read as boolean,
    createdAt: n.created_at as string,
  }));
}
