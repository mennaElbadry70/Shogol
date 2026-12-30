"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import ButtonSmall from "../button-small";
import NotificationBell from "@/components/notifications/notification-bell";
import UserMenu from "./user-menu";
import MessagesLink from "@/components/messages/messages-link";
import { createClient } from "@/lib/supabase/client";

// change the hrefs to your real routes
const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/services", label: "الاعلانات" },
  { href: "/requests", label: "الطلبات" },
  { href: "/freelancers", label: "المشتغلين" },
  { href: "/contact", label: "تواصل معنا" },
];

type NavLinksProps = {
  pathname: string;
  className: string;
  onNavigate?: () => void;
};

// the link of the current page is dark blue and bold, the others are gray
function NavLinks({ pathname, className, onNavigate }: NavLinksProps) {
  return links.map((link) => {
    // "/" must match exactly, "/requests" also stays active on "/requests/5"
    const active =
      link.href === "/"
        ? pathname === "/"
        : pathname === link.href || pathname.startsWith(`${link.href}/`);

    return (
      <li key={link.href}>
        <Link
          href={link.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`${className} ${active ? "font-bold text-supporting-blue" : "text-text-gray hover:text-supporting-blue"}`}
        >
          {link.label}
        </Link>
      </li>
    );
  });
}

function ActiveNavLinks(props: Omit<NavLinksProps, "pathname">) {
  return <NavLinks {...props} pathname={usePathname()} />;
}

// with cacheComponents, usePathname() needs a Suspense boundary on dynamic routes
function HeaderLinks(props: Omit<NavLinksProps, "pathname">) {
  return (
    <Suspense fallback={<NavLinks {...props} pathname="" />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

export default function Header() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // null = we do not know yet (avoids flashing the "login" buttons for a logged-in user)
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [freelancer, setFreelancer] = useState(false);

  // follow the Supabase session: login, logout and token refresh all trigger this
  useEffect(() => {
    const supabase = createClient();
    // the "add ad" button is for freelancers only
    async function loadRole(userId?: string) {
      if (!userId) return setFreelancer(false);
      const { data } = await supabase.from("profiles").select("role").eq("id", userId).single();
      setFreelancer(data?.role === "freelancer");
    }
    supabase.auth.getUser().then(({ data }) => {
      setLoggedIn(Boolean(data.user));
      loadRole(data.user?.id);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(Boolean(session));
      // outside the auth callback, a Supabase query inside it can lock the client
      setTimeout(() => loadRole(session?.user.id), 0);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function logout() {
    await createClient().auth.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  // shown to visitors only, reused on desktop and in the mobile menu
  const guestActions = (
    <>
      <ButtonSmall
        type="button"
        onClick={() => {
          setOpen(false);
          router.push("/register");
        }}
      >
        كن مشتغل
      </ButtonSmall>
      <Link
        href="/login"
        onClick={() => setOpen(false)}
        className="text-secondary-teal"
      >
        تسجيل الدخول
      </Link>
    </>
  );

  return (
    <header className="border-b border-gray-300 before:block before:h-1 before:bg-linear-90 before:from-[#29B1BE] before:to-[#6B79B9]">
      <div className="wrapper py-3">
        <div className="flex items-center justify-between gap-4">
          {/* logo + desktop links */}
          <div className="flex items-center gap-8">
            <Link href="/" className="shrink-0">
              <Image
                src="/wesbitLogoText.avif"
                alt="شغل"
                width={100}
                height={100}
                priority
                className="h-auto w-20 sm:w-25"
              />
            </Link>

            <nav className="hidden lg:block">
              <ul className="flex items-center gap-8">
                <HeaderLinks className="" />
              </ul>
            </nav>
          </div>

          {/* actions */}
          <div className="flex items-center gap-3 sm:gap-4">
            {loggedIn && (
              <>
                <MessagesLink />

                <NotificationBell />

                <UserMenu onLogout={logout} />

                {freelancer && (
                  <Link href="/services/new" className="whitespace-nowrap rounded-md bg-supporting-blue px-3 py-2 text-xs text-white sm:px-5 sm:text-sm">
                    اضف اعلان
                  </Link>
                )}
              </>
            )}

            {/* visitors, desktop only */}
            {loggedIn === false && (
              <div className="hidden items-center gap-4 lg:flex">
                {guestActions}
              </div>
            )}

            {/* hamburger: mobile and tablet only */}
            <button
              type="button"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="rounded-md p-1.5 text-secondary-teal lg:hidden"
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        {open && (
          <nav
            id="mobile-menu"
            aria-label="القائمة"
            className="mt-3 border-t border-gray-300 pb-2 lg:hidden"
          >
            <ul className="flex flex-col">
              <HeaderLinks
                className="block py-3"
                onNavigate={() => setOpen(false)}
              />
            </ul>

            {loggedIn === false && (
              <div className="flex items-center gap-4 pt-3">{guestActions}</div>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
