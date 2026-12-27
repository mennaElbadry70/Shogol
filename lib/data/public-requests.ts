import { createClient } from "@/lib/supabase/server";
import { buildSkillTree, collectLeaves, type SkillNode, type SkillRow } from "@/lib/skills";
import type { OwnerOffer, PublicOffer, PublicRequest, Viewer } from "@/types/public-request";

export const PAGE_SIZE = 7;

type FeedRow = {
  id: number;
  title: string;
  details: string;
  budget: number | string | null;
  status: "open" | "in_progress";
  created_at: string;
  country: string | null;
  city: string | null;
  skill_names: string[] | null;
  client_id: string;
  client_name: string | null;
  client_avatar_url: string | null;
  client_country: string | null;
  offers_count: number;
};

const FEED_COLUMNS =
  "id, title, details, budget, status, created_at, country, city, skill_names, client_id, client_name, client_avatar_url, client_country, offers_count";

function toRequest(r: FeedRow): PublicRequest {
  return {
    id: r.id,
    title: r.title,
    details: r.details,
    budget: r.budget === null ? null : Number(r.budget),
    status: r.status,
    createdAt: r.created_at,
    country: r.country ?? "",
    city: r.city ?? "",
    skillNames: r.skill_names ?? [],
    clientId: r.client_id,
    clientName: r.client_name ?? "",
    clientAvatarUrl: r.client_avatar_url,
    clientCountry: r.client_country ?? "",
    offersCount: r.offers_count,
  };
}

export type RequestFilters = {
  page: number;
  q?: string;
  // names of the skills (end-of-branch) the request must be tagged with, any of them
  skillNames?: string[];
  // free text, matched against the request's country and city
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  // "newest" (default) or "offers" = the requests that received the most offers
  sort?: "newest" | "offers";
  // only requests from this city ("بالقرب مني")
  nearCity?: string;
  // hide the requests published by this user (a freelancer does not need his own requests)
  excludeClientId?: string;
};

// remove the characters that have a meaning inside a PostgREST filter string
const cleanFilterText = (v: string) => v.replace(/[,()%*\\]/g, " ").trim();

// {"a","b"}: the Postgres array literal PostgREST expects for the "overlaps" operator
const toPgArray = (items: string[]) =>
  `{${items.map((i) => `"${i.replace(/(["\\])/g, "\\$1")}"`).join(",")}}`;

// public: works for logged-out visitors too
export async function getOpenRequests(opts: RequestFilters) {
  const supabase = await createClient();
  const from = (opts.page - 1) * PAGE_SIZE;

  let query = supabase
    .from("requests_feed")
    .select(FEED_COLUMNS, { count: "exact" })
    .eq("status", "open");

  const q = opts.q ? cleanFilterText(opts.q) : "";
  if (q) query = query.or(`title.ilike.%${q}%,details.ilike.%${q}%`);

  if (opts.skillNames && opts.skillNames.length > 0) {
    query = query.overlaps("skill_names", toPgArray(opts.skillNames));
  }

  const location = opts.location ? cleanFilterText(opts.location) : "";
  if (location) query = query.or(`country.ilike.%${location}%,city.ilike.%${location}%`);

  const nearCity = opts.nearCity ? cleanFilterText(opts.nearCity) : "";
  if (nearCity) query = query.ilike("city", `%${nearCity}%`);

  if (opts.minPrice !== undefined) query = query.gte("budget", opts.minPrice);
  if (opts.maxPrice !== undefined) query = query.lte("budget", opts.maxPrice);
  if (opts.excludeClientId) query = query.neq("client_id", opts.excludeClientId);

  if (opts.sort === "offers") query = query.order("offers_count", { ascending: false });
  query = query.order("created_at", { ascending: false }).range(from, from + PAGE_SIZE - 1);

  const { data, count, error } = await query;
  if (error) throw new Error("تعذر تحميل الطلبات");

  return {
    requests: ((data ?? []) as unknown as FeedRow[]).map(toRequest),
    total: count ?? 0,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)),
  };
}

// the whole skills tree (category -> sub category -> skill), readable by everyone
export async function getSkillTree(): Promise<SkillNode[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("id, parent_id, name_ar, sort_order")
    .order("sort_order")
    .order("id");
  return buildSkillTree((data ?? []) as SkillRow[]);
}

// ids picked in a filter -> the names of the end-of-branch skills under them.
// (requests are tagged with the end-of-branch skill, so a category means "any skill inside it")
export function skillNamesFor(tree: SkillNode[], ids: number[]): string[] {
  if (ids.length === 0) return [];
  const wanted = new Set(ids);
  const names = new Set<string>();

  function walk(node: SkillNode, inside: boolean) {
    const selected = inside || wanted.has(node.id);
    if (node.children.length === 0) {
      if (selected) names.add(node.name);
      return;
    }
    node.children.forEach((c) => walk(c, selected));
  }
  tree.forEach((root) => walk(root, false));
  return [...names];
}

// names of the skills a freelancer picked for his own profile
export async function getFreelancerSkillNames(userId: string, tree: SkillNode[]): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("profile_skills").select("skill_id").eq("user_id", userId);
  const picked = new Set(((data ?? []) as { skill_id: number }[]).map((r) => r.skill_id));
  return tree.flatMap(collectLeaves).filter((leaf) => picked.has(leaf.id)).map((leaf) => leaf.name);
}

export async function getRequest(id: number): Promise<PublicRequest | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("requests_feed")
    .select(FEED_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("تعذر تحميل الطلب");
  return data ? toRequest(data as unknown as FeedRow) : null;
}

export async function getPublicOffers(requestId: number): Promise<PublicOffer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("request_offers_public")
    .select(
      "id, freelancer_id, freelancer_name, freelancer_job_title, freelancer_avatar_url, message, created_at",
    )
    .eq("request_id", requestId)
    .order("created_at", { ascending: false });
  if (error) throw new Error("تعذر تحميل العروض");

  return (data ?? []).map((o) => ({
    id: o.id as number,
    freelancerId: o.freelancer_id as string,
    freelancerName: (o.freelancer_name as string | null) ?? "",
    freelancerJobTitle: (o.freelancer_job_title as string | null) ?? "",
    freelancerAvatarUrl: (o.freelancer_avatar_url as string | null) ?? null,
    message: o.message as string,
    createdAt: o.created_at as string,
  }));
}

// who is looking at the page: nobody, a client, or a freelancer
export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("role, city").eq("id", user.id).single();
  if (!profile) return null;
  return {
    userId: user.id,
    role: profile.role as "client" | "freelancer",
    city: ((profile.city as string | null) ?? "").trim(),
  };
}

// RLS: the request owner gets every offer on the request, a freelancer only gets his own.
// So the same query is safe for both, and it also tells us "did I already send an offer?"
export async function getPrivateOffers(requestId: number): Promise<Map<number, OwnerOffer>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("offers")
    .select("id, price, delivery_days, status")
    .eq("request_id", requestId);

  return new Map(
    (data ?? []).map((o) => [
      o.id as number,
      {
        id: o.id as number,
        price: Number(o.price),
        deliveryDays: (o.delivery_days as number | null) ?? 0,
        status: o.status as OwnerOffer["status"],
      },
    ]),
  );
}

// files attached by the client. RLS only returns them to logged-in users,
// and the bucket is private, so each file gets a temporary (1 hour) download link
export async function getAttachments(requestId: number): Promise<{ name: string; url: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("request_attachments")
    .select("file_name, storage_path")
    .eq("request_id", requestId)
    .order("id");

  const links = await Promise.all(
    (data ?? []).map(async (f) => {
      const name = f.file_name as string;
      const { data: signed } = await supabase.storage
        .from("request-files")
        .createSignedUrl(f.storage_path as string, 3600, { download: name });
      return signed ? { name, url: signed.signedUrl } : null;
    }),
  );
  return links.filter((l) => l !== null);
}

// the open request published before this one, for the "next request" link
export async function getNextRequestId(id: number): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("requests_feed")
    .select("id")
    .eq("status", "open")
    .lt("id", id)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.id as number | undefined) ?? null;
}
