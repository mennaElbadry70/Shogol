import type { SupabaseClient } from "@supabase/supabase-js";

// uploads the work photos / certificates into the user's own folder of the "portfolio" bucket
// (only works once the user is logged in)
export async function uploadPortfolio(
  supabase: SupabaseClient,
  userId: string,
  files: File[],
) {
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    await supabase.storage
      .from("portfolio")
      .upload(`${userId}/${crypto.randomUUID()}.${ext}`, file);
  }
}
