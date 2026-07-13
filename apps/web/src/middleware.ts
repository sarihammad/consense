import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { COOKIE } from "@/lib/constants";
import { clerkConfigured } from "@/lib/auth";

/**
 * Two auth modes (VISION.md §5): with Clerk configured, every route requires a
 * signed-in user except public share links, auth pages, and webhooks. Without
 * Clerk configured, every visitor gets an anonymous session cookie instead —
 * the app is fully usable with zero auth provider set up.
 */

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/v/(.*)",
  "/api/webhooks/(.*)",
]);

function anonymousMiddleware(req: NextRequest) {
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
  ? clerkMiddleware(async (auth, req) => {
      if (!isPublicRoute(req)) await auth.protect();
    })
  : anonymousMiddleware;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
