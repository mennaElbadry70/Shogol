import { createClient } from "@/lib/supabase/server";
import type { Service } from "@/types/service";

export const SERVICES_PAGE_SIZE = 6;

const COLUMNS = "id, freelancer_id, title, description, price, image_url, images, country, city, created_at";

type Row = {
  id: number; freelancer_id: string; title: string; description: string; price: number | string;
  image_url: string | null; images: string[] | null; country: string | null; city: string | null; created_at: string;
};

export type ServiceFilters = {
  page: number;
  freelancerName?: string;
  skillNames?: string[];
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  availableOnly?: boolean;
  // when given, only these services (the favorites filter)
  onlyIds?: number[];
  excludeId?: number;
  pageSize?: number;
};

const clean = (v = "") => v.replace(/[,()%*\\]/g, " ").trim();

export async function getServices(f: ServiceFilters) {
  const supabase = await createClient();
  const size = f.pageSize ?? SERVICES_PAGE_SIZE;
  const from = (f.page - 1) * size;

  let query = supabase.from("ads").select(COLUMNS, { count: "exact" }).eq("status", "active");

  // name, skills and availability belong to the freelancer: find the matching freelancers first
  const name = clean(f.freelancerName);
  if (name || f.skillNames?.length || f.availableOnly) {
    let people = supabase.from("freelancers_directory").select("id");
    if (name) people = people.ilike("full_name", `%${name}%`);
    if (f.skillNames?.length) people = people.overlaps("skill_names", f.skillNames);
    if (f.availableOnly) people = people.eq("is_available", true);
    const { data } = await people;
    query = query.in("freelancer_id", (data ?? []).map((p) => p.id));
  }

  const loc = clean(f.location);
  if (loc) query = query.or(`country.ilike.%${loc}%,city.ilike.%${loc}%`);
  if (f.minPrice !== undefined) query = query.gte("price", f.minPrice);
  if (f.maxPrice !== undefined) query = query.lte("price", f.maxPrice);
  if (f.onlyIds) query = query.in("id", f.onlyIds);
  if (f.excludeId) query = query.neq("id", f.excludeId);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + size - 1);
  if (error) throw new Error("تعذر تحميل الاعلانات");

  return {
    services: await withFreelancers((data ?? []) as Row[]),
    totalPages: Math.ceil((count ?? 0) / size),
  };
}

export async function getService(id: number): Promise<Service | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ads").select(COLUMNS).eq("id", id).in("status", ["active", "paused"]).maybeSingle();
  if (error) throw new Error("تعذر تحميل الاعلان");
  return data ? (await withFreelancers([data as Row]))[0] : null;
}

export async function getNextServiceId(id: number): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ads").select("id").eq("status", "active").lt("id", id)
    .order("id", { ascending: false }).limit(1).maybeSingle();
  return (data?.id as number | undefined) ?? null;
}

// RLS returns only the logged-in user's favorites, visitors have none
export async function getFavoriteIds(): Promise<Set<number>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Set();
  const { data } = await supabase.from("favorite_services").select("ad_id");
  return new Set((data ?? []).map((r) => r.ad_id as number));
}

async function withFreelancers(rows: Row[]): Promise<Service[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("freelancers_directory")
    .select("id, full_name, job_title, avatar_url, is_available, completion, skill_names")
    .in("id", rows.map((r) => r.freelancer_id));
  const people = new Map((data ?? []).map((p) => [p.id as string, p]));

  return rows.map((r) => {
    const p = people.get(r.freelancer_id);
    const files = [...new Set([r.image_url, ...(r.images ?? [])].filter((u): u is string => Boolean(u)))];
    return {
      id: r.id,
      title: r.title,
      description: r.description,
      price: Number(r.price),
      cover: r.image_url ?? files[0] ?? null,
      files,
      country: r.country ?? "",
      city: r.city ?? "",
      createdAt: r.created_at,
      freelancer: {
        id: r.freelancer_id,
        name: (p?.full_name as string) ?? "",
        jobTitle: (p?.job_title as string) ?? "",
        avatarUrl: (p?.avatar_url as string | null) ?? null,
        available: Boolean(p?.is_available),
        completion: (p?.completion as number) ?? 0,
        skills: (p?.skill_names as string[]) ?? [],
      },
    };
  });
}
