import { cookies } from "next/headers";
import { auth as clerkAuth } from "@clerk/nextjs/server";
import { db, schema } from "@/db/client";
import { and, eq, gte, sql } from "drizzle-orm";
import { monthlyCreditsFor, type Tier } from "@consense/core";
import { COOKIE } from "@/lib/constants";
import { clerkConfigured } from "@/lib/auth";

/**
 * Session identity. Sign-in is optional: if Clerk is configured AND the
 * visitor is signed in, the user id is Clerk's own id (`user_xxx`), resolved
 * from either the web session cookie or a mobile Bearer token —
 * clerkMiddleware() authenticates both against the same request context,
 * which is what lets one backend serve web and Expo. Otherwise — no Clerk
 * configured, or Clerk configured but the visitor hasn't signed in — we fall
 * back to the anonymous `cid` cookie (set by middleware for everyone), so the
 * free trial never requires an account.
 */

export { COOKIE, clerkConfigured };

export async function getUserId(): Promise<string | null> {
  if (clerkConfigured()) {
    const { userId } = await clerkAuth();
    if (userId) return userId;
  }
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

/** Distinct from getUserId(): true only for a real Clerk session, never the
 *  anonymous cookie fallback. Drives UI that should differ once someone has
 *  actually signed in, e.g. hiding marketing content on the homepage. */
export async function isSignedIn(): Promise<boolean> {
  if (!clerkConfigured()) return false;
  const { userId } = await clerkAuth();
  return Boolean(userId);
}

function startOfNextMonth(now = Date.now()): number {
  const d = new Date(now);
  // First instant of the next UTC month.
  const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0));
  return Math.floor(next.getTime() / 1000);
}

/** Ensure a user row exists and its daily credits are current for its tier. */
export async function ensureUser(userId: string): Promise<schema.UserRow> {
  const now = Math.floor(Date.now() / 1000);
  const existing = (await db.select().from(schema.users).where(eq(schema.users.id, userId)))[0];
  if (!existing) {
    // onConflictDoNothing: two concurrent first requests for the same
    // brand-new cookie (e.g. two tabs, or a page firing /api/me twice) can
    // both see "not found" and both try to insert — without this, the
    // loser hits a raw unique-constraint violation instead of a handled path.
    await db
      .insert(schema.users)
      .values({
        id: userId,
        tier: "free",
        creditsRemaining: monthlyCreditsFor("free"),
        creditsResetAt: startOfNextMonth(),
        createdAt: now,
      })
      .onConflictDoNothing();
    // Re-select so the returned row reflects every column's schema default
    // (email, stripe*, revenueCat*) instead of hand-listing them here —
    // and reflects the winner's row if we lost the race above.
    return (await db.select().from(schema.users).where(eq(schema.users.id, userId)))[0]!;
  }
  if (existing.creditsResetAt <= now) {
    const grant = monthlyCreditsFor(existing.tier as Tier);
    const resetAt = startOfNextMonth();
    await db
      .update(schema.users)
      .set({ creditsRemaining: grant, creditsResetAt: resetAt })
      .where(eq(schema.users.id, userId));
    return { ...existing, creditsRemaining: grant, creditsResetAt: resetAt };
  }
  return existing;
}

/**
 * Atomically consume credits; returns false if the user can't afford it. A
 * single conditional UPDATE (not read-then-write) so concurrent requests from
 * the same user can't both pass the balance check and overspend — a real risk
 * once this runs against a real network database instead of a single-process
 * SQLite file.
 */
export async function consumeCredits(userId: string, n: number): Promise<boolean> {
  await ensureUser(userId); // creates the row / rolls the daily reset if needed
  const updated = await db
    .update(schema.users)
    .set({ creditsRemaining: sql`${schema.users.creditsRemaining} - ${n}` })
    .where(and(eq(schema.users.id, userId), gte(schema.users.creditsRemaining, n)))
    .returning({ id: schema.users.id });
  return updated.length > 0;
}
