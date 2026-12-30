"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// RLS makes sure only the owner of the ad can change or delete it
export async function setAdStatus(adId: number, status: "active" | "paused"): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ads")
    .update({ status })
    .eq("id", adId)
    .in("status", ["active", "paused"])
    .select("id");

  if (error || !data || data.length === 0) return { error: "تعذر تغيير حالة الاعلان" };
  revalidatePath("/freelancer/ads");
  revalidatePath(`/services/${adId}`);
  return {};
}

export async function deleteAd(adId: number): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ads").delete().eq("id", adId).select("id");

  if (error || !data || data.length === 0) return { error: "تعذر حذف الاعلان" };
  revalidatePath("/freelancer/ads");
  return {};
}
