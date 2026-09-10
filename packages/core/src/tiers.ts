import type { Mode } from "./types";
import { MODES } from "./types";

/** Subscription tiers (VISION.md §7). Stripe price IDs are layered on in the app. */
export type Tier = "free" | "pro";

export interface TierDef {
  id: Tier;
  label: string;
  /** Monthly price in USD; 0 for free. */
  price: number;
  /** Monthly credit grant; a very high fair-use ceiling for paid tiers. */
  monthlyCredits: number;
  /** Which deliberation modes this tier can use. */
  modes: Mode[];
  /** Marketing bullet points for the pricing page. */
  features: string[];
}

export const FAIR_USE_CEILING = 100000;

export const TIERS: Record<Tier, TierDef> = {
  free: {
    id: "free",
    label: "Free",
    price: 0,
    monthlyCredits: 5,
    modes: ["consensus"],
    features: [
      "5 Consensus verdicts / month",
      "A fast 4-model panel",
      "Shareable verdicts",
      "7-day history",
    ],
  },
  pro: {
    id: "pro",
    label: "Pro",
    price: 19,
    monthlyCredits: FAIR_USE_CEILING,
    modes: MODES,
    features: [
      "Unlimited verdicts (fair use)",
      "The full frontier panel: GPT-5.1, Claude Opus 4.8, Gemini 3 Pro, DeepSeek Flash",
      "All modes: Debate, Judge, Advisory Board",
      "Custom panel: choose which models deliberate",
      "Attach images to your question",
      "Export any verdict as Markdown",
      "Unlimited history",
    ],
  },
};

export function tierAllowsMode(tier: Tier, mode: Mode): boolean {
  return TIERS[tier].modes.includes(mode);
}

/** Choosing a non-default panel is a paid feature (see PanelPicker + /api/ask). */
export function tierAllowsCustomPanel(tier: Tier): boolean {
  return tier !== "free";
}

/** Exporting a verdict (Markdown download) is a paid feature. */
export function tierAllowsExport(tier: Tier): boolean {
  return tier !== "free";
}

/** Attaching images to a question is a paid feature — vision calls cost more
 *  per request than text-only ones across every provider. */
export function tierAllowsImages(tier: Tier): boolean {
  return tier !== "free";
}

/** Hard caps enforced server-side regardless of tier, to bound cost and
 *  request size. See apps/web's upload route and /api/ask. */
export const MAX_IMAGES_PER_QUESTION = 3;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/**
 * How long an uploaded image is kept before a scheduled job deletes it (see
 * apps/web's /api/cron/cleanup-images). Every ask — including a follow-up or
 * a Debate re-run — re-fetches the image from Blob storage fresh each time
 * rather than reusing cached bytes from an earlier call, so this window
 * exists purely to keep that working for a follow-up asked shortly after the
 * original, not to let anyone browse past uploads (there's no viewer for
 * that). Most follow-ups happen the same day, so a day of headroom covers
 * the realistic case; images can carry sensitive personal content, so
 * minimizing retention beyond that is the right default, not just a cost
 * optimization.
 *
 * The cleanup cron runs once daily (Vercel Hobby's cron frequency ceiling),
 * so actual worst-case retention is closer to ~48h than a strict 24h — an
 * image created just after a given day's run won't be swept until the run a
 * full day later. Tighten the schedule in vercel.json if this project moves
 * to a paid plan and that gap matters.
 */
export const IMAGE_RETENTION_DAYS = 1;

export function monthlyCreditsFor(tier: Tier): number {
  return TIERS[tier].monthlyCredits;
}

/** Which model panel (models.ts) a subscription tier gets by default. */
export function modelTierFor(tier: Tier): "lite" | "standard" {
  return tier === "free" ? "lite" : "standard";
}

/**
 * RevenueCat entitlement identifiers, mapped to the same tiers Stripe grants.
 * Configure entitlements with these exact identifiers in the RevenueCat
 * dashboard, each backed by an App Store / Play Console product. Mobile IAP
 * and web Stripe subscriptions grant the same tiers through different rails —
 * see apps/web/src/lib/subscriptions.ts for the reconciliation logic.
 */
export const RC_ENTITLEMENT_PRO = "pro";

const TIER_RANK: Record<Tier, number> = { free: 0, pro: 1 };

/** Highest tier granted by a set of active RevenueCat entitlement identifiers. */
export function tierFromEntitlements(entitlementIds: string[]): Tier {
  let best: Tier = "free";
  for (const id of entitlementIds) {
    const t: Tier | undefined = id === RC_ENTITLEMENT_PRO ? "pro" : undefined;
    if (t && TIER_RANK[t] > TIER_RANK[best]) best = t;
  }
  return best;
}

/** The higher of two tiers — used to reconcile Stripe (web) vs RevenueCat (mobile). */
export function higherTier(a: Tier, b: Tier): Tier {
  return TIER_RANK[a] >= TIER_RANK[b] ? a : b;
}
