import Stripe from "stripe";
import type { Tier } from "@consensus/core";

/**
 * Stripe billing. Fully optional: with no STRIPE_SECRET_KEY the app runs in
 * "dev billing" mode (see /api/billing/dev-upgrade) so the whole upgrade flow is
 * testable without a Stripe account. Set the keys and it becomes real.
 */

export function billingConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

let _stripe: Stripe | null = null;
export function stripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY not set");
  // Omit apiVersion so the SDK uses the account default and we don't pin to a
  // version string the types churn on across SDK upgrades.
  if (!_stripe) _stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  return _stripe;
}

/** Map a paid tier to its configured Stripe price id. */
export function priceIdFor(tier: Exclude<Tier, "free">): string | undefined {
  return tier === "pro" ? process.env.STRIPE_PRICE_PRO : process.env.STRIPE_PRICE_POWER;
}

/** Reverse-map a Stripe price id back to a tier (used in the webhook). */
export function tierForPriceId(priceId: string | undefined): Tier {
  if (priceId && priceId === process.env.STRIPE_PRICE_PRO) return "pro";
  if (priceId && priceId === process.env.STRIPE_PRICE_POWER) return "power";
  return "free";
}

export function appUrl(): string {
  return process.env.APP_URL || "http://localhost:3000";
}
