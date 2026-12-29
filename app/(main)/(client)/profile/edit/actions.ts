"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const short = z.string().trim().max(60);
const schema = z.object({
  full_name: z.string().trim().min(2, "الاسم باللغة العربية مطلوب").max(100),
  name_en: z.string().trim().max(100),
  phone: z.string().trim().max(30),
  nationality: short,
  gender: z.enum(["male", "female"]).nullable(),
  bio: z.string().trim().max(2000),
  country: short,
  region: short,
  city: short,
  district: short,
});
const languagesSchema = z
  .array(z.object({ name: z.string().trim().min(1).max(100), level: z.number().int().min(1).max(5) }))
  .max(20);

export async function saveClientProfile(
  formData: FormData,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "يجب تسجيل الدخول اولا" };

  const text = (key: string) => String(formData.get(key) ?? "");
  let rawLanguages: unknown = [];
  try {
    rawLanguages = JSON.parse(text("languages") || "[]");
  } catch {
    return { ok: false, error: "بيانات غير صحيحة" };
  }

  const profile = schema.safeParse({
    full_name: text("fullNameAr"),
    name_en: text("fullNameEn"),
    phone: text("phone"),
    nationality: text("nationality"),
    gender: text("gender") || null,
    bio: text("bio"),
    country: text("country"),
    region: text("region"),
    city: text("city"),
    district: text("district"),
  });
  const languages = languagesSchema.safeParse(rawLanguages);
  if (!profile.success) return { ok: false, error: profile.error.issues[0]?.message ?? "بيانات غير صحيحة" };
  if (!languages.success) return { ok: false, error: "بيانات اللغات غير صحيحة" };

  const failed = { ok: false as const, error: "تعذر حفظ التعديلات، حاول مرة اخرى" };
  const { error } = await supabase.from("profiles").update(profile.data).eq("id", user.id);
  if (error) return failed;

  // insert the new list before deleting the old one, so a failure never loses languages
  const { data: old, error: readError } = await supabase.from("languages").select("id").eq("user_id", user.id);
  if (readError) return failed;
  if (languages.data.length > 0) {
    const { error: insertError } = await supabase
      .from("languages")
      .insert(languages.data.map((l) => ({ ...l, user_id: user.id })));
    if (insertError) return failed;
  }
  if (old.length > 0) {
    const { error: deleteError } = await supabase.from("languages").delete().in("id", old.map((l) => l.id));
    if (deleteError) return failed;
  }

  revalidatePath("/profile", "layout");
  return { ok: true };
}
