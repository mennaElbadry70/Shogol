"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setFavorite(adId: number, favorite: boolean): Promise<{ error?: string; login?: boolean }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { login: true };

  const table = supabase.from("favorite_services");
  const { error } = favorite
    ? await table.upsert({ user_id: user.id, ad_id: adId }, { onConflict: "user_id,ad_id", ignoreDuplicates: true })
    : await table.delete().eq("user_id", user.id).eq("ad_id", adId);
  if (error) return { error: "تعذر حفظ المفضلة" };

  revalidatePath("/services");
  return {};
}
