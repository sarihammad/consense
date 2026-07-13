import { cookies } from "next/headers";
import { auth as clerkAuth } from "@clerk/nextjs/server";
import { db, schema } from "@/db/client";
import { eq } from "drizzle-orm";
import { dailyCreditsFor, type Tier } from "@consensus/core";
import { COOKIE } from "@/lib/constants";
import { clerkConfigured } from "@/lib/auth";

/**
 * Session identity. With Clerk configured, the user id is Clerk's own id
 * (`user_xxx`) resolved from either the web session cookie or a mobile
 * Bearer token — clerkMiddleware() authenticates both against the same
 * request context, which is what lets one backend serve web and Expo. With
 * no Clerk keys set, we fall back to the anonymous `cid` cookie (set by
 * middleware) so the app runs standalone.
 */

export { COOKIE, clerkConfigured };

export async function getUserId(): Promise<string | null> {
  if (clerkConfigured()) {
    const { userId } = await clerkAuth();
    return userId;
  }
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

function startOfNextDay(now = Date.now()): number {
  const d = new Date(now);
  d.setUTCHours(24, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

/** Ensure a user row exists and its daily credits are current for its tier. */
export function ensureUser(userId: string): schema.UserRow {
  const now = Math.floor(Date.now() / 1000);
  const existing = db.select().from(schema.users).where(eq(schema.users.id, userId)).get();
  if (!existing) {
    db.insert(schema.users)
      .values({
        id: userId,
        tier: "free",
        creditsRemaining: dailyCreditsFor("free"),
        creditsResetAt: startOfNextDay(),
        createdAt: now,
      })
      .run();
    // Re-select so the returned row reflects every column's schema default
    // (email, stripe*, revenueCat*) instead of hand-listing them here.
    return db.select().from(schema.users).where(eq(schema.users.id, userId)).get()!;
  }
  if (existing.creditsResetAt <= now) {
    const grant = dailyCreditsFor(existing.tier as Tier);
    const resetAt = startOfNextDay();
    db.update(schema.users)
      .set({ creditsRemaining: grant, creditsResetAt: resetAt })
      .where(eq(schema.users.id, userId))
      .run();
    return { ...existing, creditsRemaining: grant, creditsResetAt: resetAt };
  }
  return existing;
}

/** Atomically consume credits; returns false if the user can't afford it. */
export function consumeCredits(userId: string, n: number): boolean {
  const user = ensureUser(userId);
  if (user.creditsRemaining < n) return false;
  db.update(schema.users)
    .set({ creditsRemaining: user.creditsRemaining - n })
    .where(eq(schema.users.id, userId))
    .run();
  return true;
}
