// lib/supabase/proxy.ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages that need someone signed in.
// NOTE: "/admin" only checks "signed in". Whether the person is the owner
// (role = 'admin') must be checked inside the admin pages and actions.
const PROTECTED = ["/checkout", "/account", "/admin"];

// Pages inside a protected area that signed-out visitors must be able to open
const OPEN = ["/admin/login"];

function isOpen(pathname: string): boolean {
  return OPEN.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

function isProtected(pathname: string): boolean {
  if (isOpen(pathname)) return false;
  return PROTECTED.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

function isAdminArea(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Verifies the session and refreshes it if it is close to expiring.
  // Do not put any other code between createServerClient and this line.
  const { data } = await supabase.auth.getClaims();
  const signedIn = !!data?.claims;

  const { pathname, search } = request.nextUrl;

  // Signed-out visitors can't open protected pages
  if (!signedIn && isProtected(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.search = "";

    if (isAdminArea(pathname)) {
      // Admin pages go to the admin sign-in
      loginUrl.pathname = "/admin/login";
    } else {
      // Customer pages go to the customer sign-in and come back afterwards
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", `${pathname}${search}`);
    }

    const redirectResponse = NextResponse.redirect(loginUrl);
    // Keep any refreshed session cookies, or people can be signed out by mistake
    supabaseResponse.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  // Always return this exact response object, or cookies are lost
  return supabaseResponse;
}