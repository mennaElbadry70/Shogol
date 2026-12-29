import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { OfferStatus } from "@/types/offer";
import { requestTabStatuses, type MyRequest, type MyRequestTab } from "@/types/request";

type Rel<T> = T | T[] | null;
const one = <T,>(v: Rel<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

type DeliveryRow = { details: string; files: { name: string; path: string }[] };

type RequestRow = {
  id: number;
  title: string;
  details: string;
  country: string | null;
  city: string | null;
  created_at: string;
  request_skills: { skills: Rel<{ name_ar: string }> }[];
  offers: {
    id: number;
    price: number | string;
    delivery_days: number | null;
    message: string;
    status: OfferStatus;
    freelancer_id: string;
    offer_deliveries: Rel<DeliveryRow>;
  }[];
};

const ACCEPTED: OfferStatus[] = ["in_progress", "delivered", "completed"];

// the requests I published (as a client), with the offer I accepted on each one
export async function getMyRequests(tab: MyRequestTab): Promise<MyRequest[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("requests")
    .select(
      "id, title, details, country, city, created_at, request_skills(skills(name_ar)), offers(id, price, delivery_days, message, status, freelancer_id, offer_deliveries(details, files))",
    )
    .eq("client_id", user.id)
    .in("status", requestTabStatuses[tab])
    .order("created_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل الطلبات");

  const rows = (data ?? []) as unknown as RequestRow[];

  // name + photo of the freelancers come from the safe public_profiles view
  const freelancerIds = [
    ...new Set(
      rows.flatMap((r) => r.offers.filter((o) => ACCEPTED.includes(o.status)).map((o) => o.freelancer_id)),
    ),
  ];
  const profiles = new Map<string, { name: string; jobTitle: string; avatarUrl: string | null }>();
  if (freelancerIds.length > 0) {
    const { data: people } = await supabase
      .from("public_profiles")
      .select("id, full_name, job_title, avatar_url")
      .in("id", freelancerIds);
    for (const p of people ?? []) {
      profiles.set(p.id as string, {
        name: (p.full_name as string | null) ?? "",
        jobTitle: (p.job_title as string | null) ?? "",
        avatarUrl: (p.avatar_url as string | null) ?? null,
      });
    }
  }

  // the bucket is private, so each delivered file gets a 1 hour download link
  const deliveries = new Map<number, { details: string; files: { name: string; url: string }[] }>();
  await Promise.all(
    rows
      .flatMap((r) => r.offers)
      .map(async (o) => {
        const d = one(o.offer_deliveries);
        if (!d) return;
        const files = await Promise.all(
          d.files.map(async (f) => {
            const { data: signed } = await supabase.storage
              .from("delivery-files")
              .createSignedUrl(f.path, 3600, { download: f.name });
            return signed ? { name: f.name, url: signed.signedUrl } : null;
          }),
        );
        deliveries.set(o.id, { details: d.details, files: files.filter((f) => f !== null) });
      }),
  );

  return rows.map((r) => {
    const accepted = r.offers.find((o) => ACCEPTED.includes(o.status)) ?? null;
    return {
      id: r.id,
      title: r.title,
      details: r.details,
      skills: r.request_skills
        .map((rs) => one(rs.skills)?.name_ar)
        .filter((n): n is string => Boolean(n)),
      country: r.country ?? "",
      city: r.city ?? "",
      createdAt: r.created_at,
      offersCount: r.offers.length,
      acceptedOffer: accepted && {
        id: accepted.id,
        price: Number(accepted.price),
        deliveryDays: accepted.delivery_days ?? 0,
        message: accepted.message,
        status: accepted.status,
        delivery: deliveries.get(accepted.id) ?? null,
        freelancer: profiles.get(accepted.freelancer_id) ?? null,
      },
    };
  });
}
