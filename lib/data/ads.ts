import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adTabStatuses, type Ad, type AdStatus, type AdTab } from "@/types/ad";

// RLS limits this to the logged-in freelancer's own ads
export async function getMyAds(tab: AdTab): Promise<Ad[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("ads")
    .select("id, title, description, price, image_url, country, city, status, created_at")
    .eq("freelancer_id", user.id)
    .in("status", adTabStatuses[tab])
    .order("created_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل الاعلانات");

  return (data ?? []).map((a) => ({
    id: a.id as number,
    title: a.title as string,
    description: a.description as string,
    price: Number(a.price),
    imageUrl: (a.image_url as string | null) ?? null,
    country: (a.country as string | null) ?? "",
    city: (a.city as string | null) ?? "",
    status: a.status as AdStatus,
    createdAt: a.created_at as string,
  }));
}
