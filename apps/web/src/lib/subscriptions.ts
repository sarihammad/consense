import { dailyCreditsFor, higherTier, type Tier } from "@consensus/core";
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
function ensureRow(userId: string): void {
  db.insert(schema.users)
    .values({ id: userId, tier: "free", creditsRemaining: dailyCreditsFor("free"), creditsResetAt: 0 })
    .onConflictDoNothing()
    .run();
}

function recomputeAndPersist(userId: string): void {
  const user = db.select().from(schema.users).where(eq(schema.users.id, userId)).get();
  if (!user) return;

  const stripeTier: Tier = user.stripeActive ? (user.stripeTier as Tier) : "free";
  const rcTier: Tier = user.revenueCatActive ? (user.revenueCatTier as Tier) : "free";
  const effective = higherTier(stripeTier, rcTier);

  if (effective !== user.tier) {
    // Grant the new tier's full daily credits immediately on upgrade so the
    // change is felt right away, same as the manual dev-upgrade path.
    db.update(schema.users)
      .set({ tier: effective, creditsRemaining: dailyCreditsFor(effective) })
      .where(eq(schema.users.id, userId))
      .run();
  }
}

export function setStripeSubscription(
  userId: string,
  data: { tier: Tier; active: boolean; customerId?: string; subscriptionId?: string | null }
): void {
  ensureRow(userId);
  db.update(schema.users)
    .set({
      stripeTier: data.tier,
      stripeActive: data.active,
      ...(data.customerId !== undefined ? { stripeCustomerId: data.customerId } : {}),
      ...(data.subscriptionId !== undefined ? { stripeSubscriptionId: data.subscriptionId } : {}),
    })
    .where(eq(schema.users.id, userId))
    .run();
  recomputeAndPersist(userId);
}

export function setRevenueCatSubscription(
  userId: string,
  data: { tier: Tier; active: boolean; appUserId?: string }
): void {
  ensureRow(userId);
  db.update(schema.users)
    .set({
      revenueCatTier: data.tier,
      revenueCatActive: data.active,
      ...(data.appUserId !== undefined ? { revenueCatAppUserId: data.appUserId } : {}),
    })
    .where(eq(schema.users.id, userId))
    .run();
  recomputeAndPersist(userId);
}

export function findUserByStripeCustomer(customerId: string): schema.UserRow | null {
  return (
    db.select().from(schema.users).where(eq(schema.users.stripeCustomerId, customerId)).get() ??
    null
  );
}
