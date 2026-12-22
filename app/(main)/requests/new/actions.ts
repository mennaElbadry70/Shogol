"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// "values" gives the typed text back after an error: React 19 clears the uncontrolled
// fields once a form action finishes, so the form puts these back as default values
export type NewRequestValues = {
  title: string;
  details: string;
  skillId: string;
  budget: string;
  country: string;
  city: string;
};
export type NewRequestState = { error?: string; values?: NewRequestValues };

const schema = z.object({
  title: z.string().trim().min(5, "عنوان الطلب قصير جدا").max(150),
  details: z.string().trim().min(20, "اكتب تفاصيل اكثر (20 حرفا على الاقل)").max(5000),
  skillId: z.coerce.number().int().positive("اختر المجال"),
  budget: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().positive("الميزانية غير صحيحة").optional(),
  ),
  country: z.string().trim().max(80),
  city: z.string().trim().max(80),
});

export async function createRequest(_prev: NewRequestState, formData: FormData): Promise<NewRequestState> {
  const text = (name: string) => String(formData.get(name) ?? "");
  const values: NewRequestValues = {
    title: text("title"),
    details: text("details"),
    skillId: text("skillId"),
    budget: text("budget"),
    country: text("country"),
    city: text("city"),
  };

  const parsed = schema.safeParse({
    title: formData.get("title"),
    details: formData.get("details"),
    skillId: formData.get("skillId"),
    budget: formData.get("budget"),
    country: formData.get("country") ?? "",
    city: formData.get("city") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { title, details, skillId, budget, country, city } = parsed.data;

  const { data: request, error } = await supabase
    .from("requests")
    .insert({
      client_id: user.id,
      title,
      details,
      skill_id: skillId,
      budget: budget ?? null,
      country: country || null,
      city: city || null,
    })
    .select("id")
    .single();
  if (error || !request) return { error: "تعذر نشر الطلب، حاول مرة اخرى", values };

  // the skill tags shown under the request
  const { error: tagError } = await supabase
    .from("request_skills")
    .insert({ request_id: request.id, skill_id: skillId });
  if (tagError) {
    // do not leave a request without its tag
    await supabase.from("requests").delete().eq("id", request.id);
    return { error: "تعذر نشر الطلب، حاول مرة اخرى", values };
  }

  revalidatePath("/requests");
  redirect(`/requests/${request.id}`);
}
