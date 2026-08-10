import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * Optimistic route protection (renamed from Middleware to Proxy in
 * Next.js 16 — same mechanism, see the Next.js "Proxy" guide).
 *
 * This only reads the session cookie for a fast redirect; it is not the
 * sole line of defense. `/api/users` re-verifies the session itself
 * (see `src/app/api/users/route.ts`), per the Next.js data-security guide's
 * recommendation to never rely on Proxy/Middleware alone.
 */
const PROTECTED_ROUTES = ["/users"];

export default auth((req) => {
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    req.nextUrl.pathname.startsWith(route)
  );

  if (isProtectedRoute && !req.auth) {
    const errorUrl = new URL("/error", req.nextUrl);
    errorUrl.searchParams.set("reason", "unauthenticated");
    return NextResponse.redirect(errorUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/users/:path*"],
};
