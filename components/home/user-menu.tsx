"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, LogOut, Menu, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_EVENT, uploadAvatar } from "@/lib/avatar";

type UserMenuProps = {
  onLogout: () => void | Promise<void>;
};

// round avatar button: shows the user's photo (or a person icon) and opens a small menu
export default function UserMenu({ onLogout }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // load the photo once, then follow changes made anywhere (sidebar or this menu)
  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("id", data.user.id)
        .single();
      if (!cancelled) setAvatarUrl(profile?.avatar_url ?? null);
    });

    function onChange(e: Event) {
      setAvatarUrl((e as CustomEvent<string>).detail);
    }
    window.addEventListener(AVATAR_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(AVATAR_EVENT, onChange);
    };
  }, []);

  // close on outside click and on Escape
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setUploading(true);
    const result = await uploadAvatar(file);
    setUploading(false);

    if ("error" in result) setError(result.error);
    else router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="قائمة الحساب"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gray-200 text-gray-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-teal"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="size-full object-cover" />
        ) : (
          <User className="size-5" aria-hidden="true" />
        )}
      </button>
      {/* small menu badge on the corner, like the design */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full border border-white bg-supporting-blue text-white"
      >
        <Menu className="size-2" />
      </span>

      {/* always mounted, so the file dialog still works after the menu closes */}
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="sr-only"
        tabIndex={-1}
        onChange={onPick}
      />

      {open && (
        <div
          id="user-menu"
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg shadow-[#0000001F]"
        >
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-start text-text-black hover:bg-background-light-gray"
          >
            <User className="size-4 text-secondary-teal" aria-hidden="true" />
            الملف الشخصي
          </Link>

          <button
            type="button"
            role="menuitem"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-start text-text-black hover:bg-background-light-gray disabled:opacity-60"
          >
            <ImagePlus className="size-4 text-secondary-teal" aria-hidden="true" />
            {uploading ? "جاري الرفع..." : "تغيير الصورة"}
          </button>

          {error && (
            <p role="alert" className="px-4 pb-2 text-xs text-red-500">
              {error}
            </p>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-start text-text-black hover:bg-background-light-gray"
          >
            <LogOut className="size-4 text-secondary-teal" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}
