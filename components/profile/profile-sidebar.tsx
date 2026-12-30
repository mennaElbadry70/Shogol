"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ClipboardList,
  FileText,
  ImagePlus,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquare,
  Settings,
  User,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadAvatar } from "@/lib/avatar";
import type { Freelancer } from "@/types/freelancer";

const menu: { href: string; label: string; icon: LucideIcon; dot?: boolean }[] = [
  { href: "/freelancer/profile", label: "الحساب الشخصي", icon: User },
  { href: "/freelancer/offers", label: "العروض", icon: ClipboardList },
  { href: "/freelancer/ads", label: "إعلاناتي", icon: Megaphone },
  { href: "/freelancer/client-requests", label: "طلبات العملاء", icon: Users },
  { href: "/freelancer/my-requests", label: "طلباتي", icon: FileText },
  { href: "/freelancer/notifications", label: "الاشعارات", icon: MessageSquare },
  { href: "/freelancer/profile/edit", label: "تعديل حسابي", icon: UserCog },
  { href: "/freelancer/wallet", label: "المحفظة الإلكترونية", icon: Wallet },
  { href: "/freelancer/settings", label: "اعدادات الحساب", icon: Settings },
];

const clientMenu: typeof menu = [
  { href: "/profile", label: "الحساب الشخصي", icon: User },
  { href: "/my-requests", label: "طلباتي", icon: FileText },
  { href: "/messages", label: "الرسائل", icon: MessageSquare },
  { href: "/notifications", label: "الاشعارات", icon: Bell },
  { href: "/profile/edit", label: "تعديل حسابي", icon: UserCog },
  { href: "/profile/wallet", label: "المحفظة الإلكترونية", icon: Wallet },
  { href: "/profile/settings", label: "اعدادات الحساب", icon: Settings },
];

export default function ProfileSidebar({
  freelancer,
  isClient = false,
}: {
  freelancer: Freelancer;
  isClient?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  async function onAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage(null);

    const result = await uploadAvatar(file);
    if ("error" in result) setMessage(result.error);
    else router.refresh();
  }

  function toggleAvailable() {
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ is_available: !freelancer.available })
        .eq("id", freelancer.id);
      if (error) setMessage("تعذر تغيير الحالة");
      else router.refresh();
    });
  }

  async function logout() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="rounded-md bg-background-white pb-4 shadow-sm">
      {/* avatar + name */}
      <div className="flex flex-col items-center gap-1 px-5 text-center">
        {/* wrapper has no overflow-hidden, so the camera button can sit on the photo's corner */}
        <div className="relative -mt-12 size-24">
          <div className="size-full overflow-hidden rounded-md bg-gray-200">
            {freelancer.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={freelancer.avatarUrl} alt="" className="size-full object-cover" />
            ) : (
              <User className="m-auto mt-5 size-14 text-gray-400" aria-hidden="true" />
            )}
          </div>
          <label className="absolute -bottom-2 -left-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-supporting-blue text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-secondary-teal">
            <ImagePlus className="size-4" aria-hidden="true" />
            <span className="sr-only">تغيير الصورة</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="sr-only" onChange={onAvatar} />
          </label>
        </div>

        <h3 className="mt-2 font-bold text-supporting-blue">{freelancer.fullNameAr || "—"}</h3>
        {!isClient && <p className="text-xs text-text-gray">{freelancer.jobTitle}</p>}
        {(freelancer.country || freelancer.city) && (
          <p className="flex items-center gap-1 text-xs text-text-gray">
            <MapPin className="size-3" aria-hidden="true" />
            {[freelancer.country, freelancer.city].filter(Boolean).join("، ")}
          </p>
        )}

        {/* completion bar */}
        <div className="mt-2 w-full">
          <div className="h-1.5 w-full rounded-full bg-gray-200">
            <div className="h-full rounded-full bg-notify-green" style={{ width: `${freelancer.completion}%` }} />
          </div>
          <p className="mt-1 text-[10px] text-text-gray">{freelancer.completion}%</p>
        </div>
      </div>

      {!isClient && (
      <div className="mt-3 flex items-center justify-between px-5 text-xs text-text-gray">
        <span>الحالة</span>
        <button
          type="button"
          role="switch"
          aria-checked={freelancer.available}
          onClick={toggleAvailable}
          disabled={pending}
          className={`flex cursor-pointer items-center gap-2 rounded-full px-2.5 py-1 text-xs disabled:opacity-60 ${
            freelancer.available ? "bg-notify-green/15 text-notify-green" : "bg-red-100 text-red-500"
          }`}
        >
          {freelancer.available ? "متاح" : "غير متاح"}
          <span
            aria-hidden="true"
            className={`relative h-4 w-8 rounded-full transition-colors ${
              freelancer.available ? "bg-notify-green" : "bg-red-400"
            }`}
          >
            <span
              className={`absolute top-0.5 size-3 rounded-full bg-white transition-all ${
                freelancer.available ? "left-[18px]" : "left-0.5"
              }`}
            />
          </span>
        </button>
      </div>
      )}
      {message && (
        <p role="alert" className="mt-2 px-5 text-xs text-red-500">
          {message}
        </p>
      )}

      {/* menu */}
      <nav aria-label="قائمة الحساب" className="mt-4">
        <ul>
          {(isClient ? clientMenu : menu).map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href} className="border-t border-gray-100">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-5 py-3 text-sm ${
                    active ? "font-bold text-secondary-teal" : "text-text-black"
                  }`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
          <li className="border-t border-gray-100">
            <button type="button" onClick={logout} className="flex w-full cursor-pointer items-center gap-3 px-5 py-3 text-sm text-text-black">
              <LogOut className="size-4" aria-hidden="true" />
              تسجيل الخروج
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
