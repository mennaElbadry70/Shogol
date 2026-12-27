"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type NewRequestState = { error?: string };

const schema = z.object({
  title: z.string().trim().min(5, "عنوان الطلب قصير جدا").max(150),
  details: z.string().trim().min(20, "اكتب تفاصيل اكثر (20 حرفا على الاقل)").max(5000),
  skillIds: z.array(z.coerce.number().int().positive()).max(5, "اختر 5 مهارات على الاكثر"),
  budget: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().positive("الميزانية غير صحيحة").optional(),
  ),
  country: z.string().trim().max(80),
  city: z.string().trim().max(80),
});

const attachmentsSchema = z.array(z.object({ name: z.string().min(1).max(255), path: z.string() })).max(5);

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function createRequest(_prev: NewRequestState, formData: FormData): Promise<NewRequestState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // the browser already uploaded the files, only accept paths inside this user's folder
  const files = attachmentsSchema.safeParse(parseJson(String(formData.get("attachments") ?? "[]")));
  if (!files.success || files.data.some((f) => !f.path.startsWith(`${user.id}/`))) {
    return { error: "تعذر رفع الملفات، حاول مرة اخرى" };
  }

  // if the request is not saved, its files must not stay in storage
  async function fail(message: string): Promise<NewRequestState> {
    if (files.data && files.data.length > 0) {
      await supabase.storage.from("request-files").remove(files.data.map((f) => f.path));
    }
    return { error: message };
  }

  const parsed = schema.safeParse({
    title: formData.get("title"),
    details: formData.get("details"),
    skillIds: formData.getAll("skillIds"),
    budget: formData.get("budget"),
    country: formData.get("country") ?? "",
    city: formData.get("city") ?? "",
  });
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  const { title, details, budget, country, city } = parsed.data;
  const skillIds = [...new Set(parsed.data.skillIds)];
  const failed = "تعذر نشر الطلب، حاول مرة اخرى";

  const { data: request, error } = await supabase
    .from("requests")
    .insert({
      client_id: user.id,
      title,
      details,
      skill_id: skillIds[0] ?? null,
      budget: budget ?? null,
      country: country || null,
      city: city || null,
    })
    .select("id")
    .single();
  if (error || !request) return fail(failed);

  const results = await Promise.all([
    skillIds.length > 0
      ? supabase.from("request_skills").insert(skillIds.map((skill_id) => ({ request_id: request.id, skill_id })))
      : null,
    files.data.length > 0
      ? supabase
          .from("request_attachments")
          .insert(files.data.map((f) => ({ request_id: request.id, file_name: f.name, storage_path: f.path })))
      : null,
  ]);
  if (results.some((r) => r?.error)) {
    // do not leave a half saved request (its skills and attachment rows are deleted with it)
    await supabase.from("requests").delete().eq("id", request.id);
    return fail(failed);
  }

  revalidatePath("/requests");
  redirect(`/requests/${request.id}`);
}
