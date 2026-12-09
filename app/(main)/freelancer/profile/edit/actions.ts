"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { platforms } from "@/lib/profile-constants";

const levelItem = z.object({
  name: z.string().trim().min(1).max(100),
  level: z.number().int().min(1).max(5),
});

const schema = z.object({
  fullNameAr: z.string().trim().min(2, "الاسم باللغة العربية مطلوب").max(100),
  fullNameEn: z.string().trim().max(100),
  phone: z.string().trim().min(5, "رقم الجوال مطلوب").max(30),
  jobTitle: z.string().trim().min(2, "المسمى الوظيفي مطلوب").max(100),
  nationality: z.string().trim().max(60),
  gender: z.enum(["male", "female"]).nullable(),
  accountType: z.enum(["individual", "company"]),
  nationalId: z.string().trim().max(40),
  bio: z.string().trim().max(2000),
  country: z.string().trim().max(60),
  region: z.string().trim().max(60),
  city: z.string().trim().max(60),
  district: z.string().trim().max(60),
  skillIds: z.array(z.number().int().positive()).max(50),
  certificates: z.array(levelItem).max(30),
  languages: z.array(levelItem).max(20),
  galleryAdd: z.array(z.object({ fileName: z.string().max(200), storagePath: z.string().max(300) })).max(30),
  galleryRemove: z.array(z.number().int().positive()).max(100),
});

export type SaveResult = { ok: true } | { ok: false; error: string };

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "");

function json(fd: FormData, key: string): unknown {
  try {
    return JSON.parse(text(fd, key) || "[]");
  } catch {
    return [];
  }
}

// "haraj.com.sa/me" -> "https://haraj.com.sa/me"; anything that is not http(s) is rejected
function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function saveProfile(formData: FormData): Promise<SaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "يجب تسجيل الدخول اولا" };

  const parsed = schema.safeParse({
    fullNameAr: text(formData, "fullNameAr"),
    fullNameEn: text(formData, "fullNameEn"),
    phone: text(formData, "phone"),
    jobTitle: text(formData, "jobTitle"),
    nationality: text(formData, "nationality"),
    gender: text(formData, "gender") || null,
    accountType: text(formData, "accountType") || "individual",
    nationalId: text(formData, "nationalId"),
    bio: text(formData, "bio"),
    country: text(formData, "country"),
    region: text(formData, "region"),
    city: text(formData, "city"),
    district: text(formData, "district"),
    skillIds: json(formData, "skillIds"),
    certificates: json(formData, "certificates"),
    languages: json(formData, "languages"),
    galleryAdd: json(formData, "galleryAdd"),
    galleryRemove: json(formData, "galleryRemove"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "بيانات غير صحيحة" };
  const d = parsed.data;

  // uploaded files must live in this user's own folder
  if (d.galleryAdd.some((g) => !g.storagePath.startsWith(`${user.id}/`))) {
    return { ok: false, error: "مسار ملف غير صالح" };
  }

  const links: Record<string, string> = {};
  for (const p of platforms) {
    const url = normalizeUrl(text(formData, `link_${p.key}`));
    if (url === null) return { ok: false, error: `رابط ${p.label} غير صحيح` };
    if (url) links[p.key] = url;
  }

  // delete the storage files of removed gallery items first (we need their paths)
  if (d.galleryRemove.length > 0) {
    const { data: removed } = await supabase
      .from("profile_gallery")
      .select("storage_path")
      .eq("user_id", user.id)
      .in("id", d.galleryRemove);
    const paths = (removed ?? []).map((r) => r.storage_path as string);
    if (paths.length > 0) await supabase.storage.from("portfolio").remove(paths);
  }

  // one atomic call: updates profiles + replaces skills/certificates/languages/links/gallery
  const { error } = await supabase.rpc("save_freelancer_profile", {
    p: {
      full_name: d.fullNameAr,
      name_en: d.fullNameEn,
      phone: d.phone,
      job_title: d.jobTitle,
      nationality: d.nationality,
      gender: d.gender ?? "",
      account_kind: d.accountType,
      national_id: d.nationalId,
      bio: d.bio,
      country: d.country,
      region: d.region,
      city: d.city,
      district: d.district,
      skill_ids: d.skillIds,
      certificates: d.certificates,
      languages: d.languages,
      links,
      gallery_add: d.galleryAdd.map((g) => ({ file_name: g.fileName, storage_path: g.storagePath })),
      gallery_remove: d.galleryRemove,
    },
  });
  if (error) return { ok: false, error: "تعذر حفظ التعديلات، حاول مرة اخرى" };

  revalidatePath("/freelancer", "layout");
  return { ok: true };
}
