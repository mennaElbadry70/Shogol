"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  offerId: z.number().int().positive(),
  details: z.string().trim().min(10, "اكتب تفاصيل التسليم (10 احرف على الاقل)").max(5000),
  files: z.array(z.object({ name: z.string().min(1).max(255), path: z.string() })).max(5),
});

// "تسليم الطلب": saving the delivery form also moves the offer to "delivered" (DB trigger).
// RLS makes sure it is the freelancer's own offer and that it is still in progress.
export async function deliverOffer(input: z.input<typeof schema>): Promise<{ error?: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { offerId, details, files } = parsed.data;
  const { error } = await supabase.from("offer_deliveries").insert({ offer_id: offerId, details, files });
  if (error) return { error: "تعذر تسليم الطلب، حاول مرة اخرى" };

  revalidatePath("/freelancer/offers");
  revalidatePath("/my-requests");
  revalidatePath("/freelancer/my-requests");
  return {};
}
