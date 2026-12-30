import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// routes only for logged-in users
const protectedRoutes = ["/profile", "/freelancer", "/offers", "/requests/new", "/services/new", "/my-requests", "/notifications", "/messages"];
// routes only for visitors (a logged-in user is sent home)
const guestRoutes = ["/login", "/register", "/forgot-password"];

function matches(pathname: string, routes: string[]) {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // also refreshes the session cookie when it is about to expire
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  let redirectTo: string | null = null;
  // where the login page sends the visitor back to after a successful login
  let loginNext: string | null = null;

  if (!user && matches(pathname, protectedRoutes)) {
    redirectTo = "/login";
    loginNext = pathname + request.nextUrl.search;
  }
  if (user && matches(pathname, guestRoutes)) redirectTo = "/";

  if (redirectTo) {
    const target = new URL(redirectTo, request.url);
    if (loginNext) target.searchParams.set("next", loginNext);
    const redirect = NextResponse.redirect(target);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|m4v)$).*)",
  ],
};
