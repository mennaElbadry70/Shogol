import { createClient } from "@/lib/supabase/client";

// every component that shows the user's photo listens to this event
export const AVATAR_EVENT = "avatar-updated";

const BUCKET = "profile-media";
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

// uploads a new profile photo, saves its url in profiles.avatar_url, removes the old file,
// then tells the header / sidebar to refresh their picture
export async function uploadAvatar(file: File): Promise<{ url: string } | { error: string }> {
  const ext = extensions[file.type];
  if (!ext) return { error: "اختر صورة بصيغة JPG او PNG او WebP" };
  if (file.size > 5 * 1024 * 1024) return { error: "حجم الصورة يجب ألا يزيد عن 5MB" };

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "يجب تسجيل الدخول اولا" };

  const { data: old } = await supabase.from("profiles").select("avatar_url").eq("id", user.id).single();

  const path = `${user.id}/avatar-${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { error: "تعذر رفع الصورة، حاول مرة اخرى" };

  const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: url })
    .eq("id", user.id);
  if (updateError) {
    await supabase.storage.from(BUCKET).remove([path]);
    return { error: "تعذر حفظ الصورة" };
  }

  // delete the previous photo so old files do not pile up
  const marker = `/${BUCKET}/`;
  const previous = old?.avatar_url as string | null | undefined;
  if (previous?.includes(marker)) {
    await supabase.storage.from(BUCKET).remove([decodeURIComponent(previous.split(marker)[1])]);
  }

  window.dispatchEvent(new CustomEvent(AVATAR_EVENT, { detail: url }));
  return { url };
}
