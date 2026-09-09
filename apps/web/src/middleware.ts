import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { COOKIE } from "@/lib/constants";
import { clerkConfigured } from "@/lib/auth";

/**
 * Sign-in is optional. Everyone gets an anonymous session cookie so the free
 * trial (a few questions/day, no signup) works immediately, whether or not
 * Clerk is configured — signing in (when Clerk is configured) just upgrades
 * you to a persistent, cross-device identity for history and subscriptions.
 * Clerk's middleware still runs so `auth()` resolves correctly downstream for
 * whoever *is* signed in; it just never calls `auth.protect()`.
 */
function ensureAnonymousCookie(req: NextRequest): NextResponse {
  const res = NextResponse.next();
  if (!req.cookies.get(COOKIE)) {
    const id = `u_${crypto.randomUUID()}`;
    res.cookies.set(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
  return res;
}

export default clerkConfigured()
  ? clerkMiddleware(async (_auth, req) => ensureAnonymousCookie(req))
  : ensureAnonymousCookie;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png).*)"],
};
