import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Freelancer, Level, LevelItem, SkillOption } from "@/types/freelancer";

// PostgREST returns a joined row as an object or as an array depending on the relation
type Rel<T> = T | T[] | null;
const one = <T,>(v: Rel<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

const asLevel = (n: number): Level => Math.min(5, Math.max(1, Math.round(n))) as Level;

// getFreelancer() is called by the layout AND the page: cache() makes it one query per request
export const getAccount = cache(async (): Promise<Freelancer & { role: string }> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, specRes, certRes, langRes, galleryRes, linksRes, badgesRes, verifRes] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("profile_skills").select("skill_id, skills(name_ar)").eq("user_id", user.id),
      supabase.from("certificates").select("name, level").eq("user_id", user.id).order("id"),
      supabase.from("languages").select("name, level").eq("user_id", user.id).order("id"),
      supabase
        .from("profile_gallery")
        .select("id, file_name, storage_path")
        .eq("user_id", user.id)
        .order("id"),
      supabase.from("profile_links").select("platform, url").eq("user_id", user.id),
      supabase.from("user_badges").select("badges(label, icon)").eq("user_id", user.id),
      supabase.from("profile_verifications").select("type, verified").eq("user_id", user.id),
    ]);

  const p = profileRes.data;
  if (profileRes.error || !p) throw new Error("تعذر تحميل الملف الشخصي");

  const specialties = (specRes.data ?? []).map((r) => ({
    id: r.skill_id as number,
    name: one<{ name_ar: string }>(r.skills as Rel<{ name_ar: string }>)?.name_ar ?? "",
  }));
  const toLevels = (rows: { name: string; level: number }[] | null): LevelItem[] =>
    (rows ?? []).map((r) => ({ name: r.name, level: asLevel(r.level) }));
  const certificates = toLevels(certRes.data);
  const languages = toLevels(langRes.data);

  const links = Object.fromEntries((linksRes.data ?? []).map((l) => [l.platform, l.url]));
  const verified = new Map((verifRes.data ?? []).map((v) => [v.type, v.verified as boolean]));

  const freelancer: Freelancer & { role: string } = {
    role: p.role,
    id: user.id,
    fullNameAr: p.full_name ?? "",
    fullNameEn: p.name_en ?? "",
    jobTitle: p.job_title ?? "",
    email: user.email ?? "",
    phone: p.phone ?? "",
    gender: p.gender ?? null,
    nationality: p.nationality ?? "",
    accountType: p.account_kind ?? "individual",
    nationalId: p.national_id ?? "",
    country: p.country ?? "",
    city: p.city ?? "",
    region: p.region ?? "",
    district: p.district ?? "",
    bio: p.bio ?? "",
    available: p.is_available ?? false,
    completion: 0,
    avatarUrl: p.avatar_url ?? null,
    specialties,
    certificates,
    languages,
    gallery: (galleryRes.data ?? []).map((g) => ({
      id: g.id as number,
      name: g.file_name as string,
      path: g.storage_path as string,
    })),
    badges: (badgesRes.data ?? [])
      .map((b) => one<{ label: string; icon: string }>(b.badges as Rel<{ label: string; icon: string }>))
      .filter((b): b is { label: string; icon: string } => b !== null),
    verifications: [
      {
        label: "البريد الالكتروني",
        verified: Boolean(user.email_confirmed_at) || verified.get("email") === true,
      },
      { label: "وثيقة العمل الحر", verified: verified.get("freelance_document") === true },
    ],
    links,
  };

  // profile completion = how many of these 12 things are filled in
  // clients have no job title, ID, specialties or certificates
  const clientChecks = [
    freelancer.avatarUrl,
    freelancer.fullNameAr,
    freelancer.phone,
    freelancer.bio,
    freelancer.gender,
    freelancer.country,
    freelancer.city,
    languages.length > 0,
  ];
  const freelancerChecks = [
    freelancer.avatarUrl,
    freelancer.fullNameAr,
    freelancer.jobTitle,
    freelancer.phone,
    freelancer.bio,
    freelancer.gender,
    freelancer.nationalId,
    freelancer.country,
    freelancer.city,
    specialties.length > 0,
    certificates.length > 0,
    languages.length > 0,
  ];
  const checks = p.role === "client" ? clientChecks : freelancerChecks;
  freelancer.completion = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  return freelancer;
});

// the /freelancer area
export const getFreelancer = cache(async (): Promise<Freelancer> => {
  const account = await getAccount();
  if (account.role !== "freelancer") redirect("/");
  return account;
});

// the client's own pages
export const getClient = cache(async (): Promise<Freelancer> => {
  const account = await getAccount();
  if (account.role !== "client") redirect("/freelancer/profile");
  return account;
});

// all specialties the freelancer can pick (only leaves of the tree, grouped by their parent)
export const getSkillOptions = cache(async (): Promise<SkillOption[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("skills")
    .select("id, parent_id, name_ar, sort_order")
    .order("sort_order");
  if (error || !data) return [];

  const parentIds = new Set(data.map((s) => s.parent_id).filter((id) => id !== null));
  const byId = new Map(data.map((s) => [s.id as number, s.name_ar as string]));

  return data
    .filter((s) => !parentIds.has(s.id)) // leaves only: DB policy rejects parent categories
    .map((s) => ({
      id: s.id as number,
      name: s.name_ar as string,
      group: s.parent_id ? (byId.get(s.parent_id) ?? "") : "",
    }));
});
