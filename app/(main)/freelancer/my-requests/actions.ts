"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// "تم استكمال الطلب": the client confirms the work is done.
// RLS only lets the owner of the request do this, and the DB trigger then closes the request.
export async function completeOffer(offerId: number): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("offers")
    .update({ status: "completed" })
    .eq("id", offerId)
    .in("status", ["in_progress", "delivered"])
    .select("id");

  if (error || !data || data.length === 0) return { error: "تعذر استكمال الطلب، حاول مرة اخرى" };
  revalidatePath("/freelancer/my-requests");
  return {};
}
