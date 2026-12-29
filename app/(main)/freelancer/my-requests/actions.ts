"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// "قبول التسليم": the client accepts the delivered work.
// RLS only lets the owner of the request do this, and the DB trigger then closes the request.
export async function completeOffer(offerId: number): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("offers")
    .update({ status: "completed" })
    .eq("id", offerId)
    .eq("status", "delivered")
    .select("id");

  if (error || !data || data.length === 0) return { error: "تعذر استكمال الطلب، حاول مرة اخرى" };
  revalidatePath("/freelancer/my-requests");
  revalidatePath("/my-requests");
  revalidatePath("/freelancer/offers");
  return {};
}
