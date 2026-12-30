"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type NewAdState = { error?: string };

const schema = z.object({
  title: z.string().trim().min(5, "عنوان الاعلان قصير جدا").max(150),
  details: z.string().trim().min(20, "اكتب تفاصيل اكثر (20 حرفا على الاقل)").max(5000),
  price: z.coerce.number().positive("اكتب سعرا صحيحا"),
  skillId: z.coerce.number().int().positive("اختر التصنيف"),
  paths: z.array(z.string()).max(5),
});

const isImage = (path: string) => /\.(jpe?g|png|webp)$/i.test(path);

export async function createAd(_prev: NewAdState, formData: FormData): Promise<NewAdState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = schema.safeParse({
    title: formData.get("title"),
    details: formData.get("details"),
    price: formData.get("price"),
    skillId: formData.get("skillId"),
    paths: formData.getAll("paths"),
  });
  // the browser already uploaded the files, only accept paths inside this user's folder
  const paths = formData.getAll("paths").map(String).filter((p) => p.startsWith(`${user.id}/`));

  // if the ad is not saved, its files must not stay in storage
  async function fail(error: string): Promise<NewAdState> {
    if (paths.length > 0) await supabase.storage.from("ad-files").remove(paths);
    return { error };
  }

  if (!parsed.success) return fail(parsed.error.issues[0].message);
  if (paths.length !== parsed.data.paths.length) return fail("تعذر رفع الملفات، حاول مرة اخرى");

  const urls = paths.map((p) => supabase.storage.from("ad-files").getPublicUrl(p).data.publicUrl);
  const cover = urls.find(isImage) ?? null;
  const { data: profile } = await supabase.from("profiles").select("country, city").eq("id", user.id).single();

  // the database only lets freelancers insert
  const { error } = await supabase.from("ads").insert({
    freelancer_id: user.id,
    title: parsed.data.title,
    description: parsed.data.details,
    price: parsed.data.price,
    skill_id: parsed.data.skillId,
    image_url: cover,
    images: urls.filter((u) => u !== cover),
    country: profile?.country ?? null,
    city: profile?.city ?? null,
    status: "active",
  });
  if (error) return fail("تعذر نشر الاعلان، حاول مرة اخرى");

  revalidatePath("/services");
  revalidatePath("/freelancer/ads");
  redirect("/freelancer/ads");
}
