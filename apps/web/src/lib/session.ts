import { cookies } from "next/headers";
import { db, schema } from "@/db/client";
import { eq } from "drizzle-orm";
import { dailyCreditsFor, type Tier } from "@consensus/core";
import { COOKIE } from "@/lib/constants";

/**
 * Lightweight session. For the MVP we identify users by an anonymous `cid`
 * cookie (set by middleware), which is enough for run history and per-user
 * daily rate limiting. Production swaps this for real auth (Clerk) — see
 * VISION.md §5 — without changing the repository interface below.
 */

export { COOKIE };

export async function getUserId(): Promise<string | null> {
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
    const grant = dailyCreditsFor("free");
    const row: typeof schema.users.$inferInsert = {
      id: userId,
      tier: "free",
      creditsRemaining: grant,
      creditsResetAt: startOfNextDay(),
      createdAt: now,
    };
    db.insert(schema.users).values(row).run();
    return { ...row, email: null, stripeCustomerId: null, stripeSubscriptionId: null } as schema.UserRow;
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
