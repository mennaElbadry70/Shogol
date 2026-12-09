"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// "تسليم الطلب": in_progress -> delivered. RLS + the DB trigger make sure it is the freelancer's own offer.
export async function deliverOffer(offerId: number): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("offers")
    .update({ status: "delivered" })
    .eq("id", offerId)
    .eq("status", "in_progress")
    .select("id");

  if (error) return { error: "تعذر تسليم الطلب، حاول مرة اخرى" };
  if (!data || data.length === 0) return { error: "لا يمكن تسليم هذا العرض" };

  revalidatePath("/freelancer/offers");
  return {};
}
