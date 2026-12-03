import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { tabStatuses, type OfferStatus, type OfferTab, type OfferWithRequest } from "@/types/offer";

type Rel<T> = T | T[] | null;
const one = <T,>(v: Rel<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

type RequestRow = {
  id: number;
  title: string;
  details: string;
  country: string | null;
  city: string | null;
  created_at: string;
  request_skills: { skills: Rel<{ name_ar: string }> }[];
};

type OfferRow = {
  id: number;
  price: number | string;
  delivery_days: number | null;
  message: string;
  status: OfferStatus;
  requests: Rel<RequestRow>;
};

// RLS already limits this to the logged-in freelancer's own offers
export async function getMyOffers(tab: OfferTab): Promise<OfferWithRequest[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("offers")
    .select(
      "id, price, delivery_days, message, status, requests(id, title, details, country, city, created_at, request_skills(skills(name_ar)))",
    )
    .eq("freelancer_id", user.id)
    .in("status", tabStatuses[tab])
    .order("created_at", { ascending: false });

  if (error) throw new Error("تعذر تحميل العروض");

  return ((data ?? []) as unknown as OfferRow[]).flatMap((o) => {
    const r = one(o.requests);
    if (!r) return [];
    return [
      {
        id: o.id,
        price: Number(o.price),
        deliveryDays: o.delivery_days ?? 0,
        message: o.message,
        status: o.status,
        request: {
          id: r.id,
          title: r.title,
          details: r.details,
          skills: r.request_skills
            .map((rs) => one(rs.skills)?.name_ar)
            .filter((n): n is string => Boolean(n)),
          country: r.country ?? "",
          city: r.city ?? "",
          createdAt: r.created_at,
        },
      },
    ];
  });
}
