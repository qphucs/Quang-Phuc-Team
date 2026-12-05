import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/** Routes reachable without a session: guests can browse these (docs/01-scope.md §2). */
const GUEST_PATHS = ["/", "/login", "/trend", "/tai", "/tu-lieu"];
const GUEST_PREFIXES = ["/hoc"];
const DEV_PUBLIC_PATHS = ["/kitchen-sink"];

function isGuestPath(pathname: string): boolean {
  if (GUEST_PATHS.includes(pathname)) return true;
  return GUEST_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Optimistic gate: only checks that a session cookie exists.
 * Real verification happens in layouts (lib/session.ts) and Server Actions (lib/action.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request));
  const isPublic =
    isGuestPath(pathname) || (process.env.NODE_ENV !== "production" && DEV_PUBLIC_PATHS.includes(pathname));
  const isServerAction = request.method === "POST" && request.headers.has("next-action");

  if (!hasSession && !isPublic && !isServerAction) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\.(?:png|jpg|jpeg|svg|webp|ico|txt|webmanifest|js)$).*)"],
};
