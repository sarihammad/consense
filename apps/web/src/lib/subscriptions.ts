import { monthlyCreditsFor, higherTier, type Tier } from "@consense/core";
import { db, schema } from "@/db/client";
import { eq } from "drizzle-orm";

/**
 * Subscription reconciliation — the production pattern for combining a Stripe
 * web subscription with RevenueCat mobile IAP under one account (VISION.md
 * §5). Each rail is tracked independently (stripeTier/stripeActive,
 * revenueCatTier/revenueCatActive); the *effective* tier a user gets is always
 * the higher of the two. This means:
 *   - subscribing on the web, then opening the app, doesn't lose Pro access
 *   - an expired mobile trial doesn't downgrade someone who separately pays via Stripe
 *   - neither webhook has to know about the other rail
 *
 * Both webhook handlers (Stripe, RevenueCat) call setStripeSubscription /
 * setRevenueCatSubscription, which both funnel through here.
 */

/**
 * Insert a bare row if one doesn't exist yet. A subscription event (a webhook,
 * or dev-upgrade) can in principle arrive before any request has called
 * ensureUser() — without this, the UPDATE below would silently affect zero
 * rows and the subscription would be lost.
 */
async function ensureRow(userId: string): Promise<void> {
  await db
    .insert(schema.users)
    .values({ id: userId, tier: "free", creditsRemaining: monthlyCreditsFor("free"), creditsResetAt: 0 })
    .onConflictDoNothing();
}

async function recomputeAndPersist(userId: string): Promise<void> {
  const user = (await db.select().from(schema.users).where(eq(schema.users.id, userId)))[0];
  if (!user) return;

  const stripeTier: Tier = user.stripeActive ? (user.stripeTier as Tier) : "free";
  const rcTier: Tier = user.revenueCatActive ? (user.revenueCatTier as Tier) : "free";
  const effective = higherTier(stripeTier, rcTier);

  if (effective !== user.tier) {
    // Grant the new tier's full daily credits immediately on upgrade so the
    // change is felt right away, same as the manual dev-upgrade path.
    await db
      .update(schema.users)
      .set({ tier: effective, creditsRemaining: monthlyCreditsFor(effective) })
      .where(eq(schema.users.id, userId));
  }
}

export async function setStripeSubscription(
  userId: string,
  data: { tier: Tier; active: boolean; customerId?: string; subscriptionId?: string | null }
): Promise<void> {
  await ensureRow(userId);
  await db
    .update(schema.users)
    .set({
      stripeTier: data.tier,
      stripeActive: data.active,
      ...(data.customerId !== undefined ? { stripeCustomerId: data.customerId } : {}),
      ...(data.subscriptionId !== undefined ? { stripeSubscriptionId: data.subscriptionId } : {}),
    })
    .where(eq(schema.users.id, userId));
  await recomputeAndPersist(userId);
}

export async function setRevenueCatSubscription(
  userId: string,
  data: { tier: Tier; active: boolean; appUserId?: string }
): Promise<void> {
  await ensureRow(userId);
  await db
    .update(schema.users)
    .set({
      revenueCatTier: data.tier,
      revenueCatActive: data.active,
      ...(data.appUserId !== undefined ? { revenueCatAppUserId: data.appUserId } : {}),
    })
    .where(eq(schema.users.id, userId));
  await recomputeAndPersist(userId);
}

export async function findUserByStripeCustomer(customerId: string): Promise<schema.UserRow | null> {
  const rows = await db.select().from(schema.users).where(eq(schema.users.stripeCustomerId, customerId));
  return rows[0] ?? null;
}
