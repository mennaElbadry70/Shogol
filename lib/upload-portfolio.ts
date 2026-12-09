import type { SupabaseClient } from "@supabase/supabase-js";

// uploads the work photos / certificates into the user's own folder of the "portfolio" bucket
// (only works once the user is logged in) and records each file in the profile_gallery table,
// so it shows up later in the freelancer's "edit profile" page
export async function uploadPortfolio(
  supabase: SupabaseClient,
  userId: string,
  files: File[],
) {
  const rows: { user_id: string; file_name: string; storage_path: string }[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("portfolio").upload(path, file);
    if (!error) rows.push({ user_id: userId, file_name: file.name, storage_path: path });
  }

  if (rows.length > 0) await supabase.from("profile_gallery").insert(rows);
}
