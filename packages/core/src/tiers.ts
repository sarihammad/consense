import type { Mode } from "./types";
import { MODES } from "./types";

/** Subscription tiers (VISION.md §7). Stripe price IDs are layered on in the app. */
export type Tier = "free" | "pro" | "power";

export interface TierDef {
  id: Tier;
  label: string;
  /** Monthly price in USD; 0 for free. */
  price: number;
  /** Monthly credit grant. Power is a very high fair-use ceiling. */
  monthlyCredits: number;
  /** Which deliberation modes this tier can use. */
  modes: Mode[];
  /** Marketing bullet points for the pricing page. */
  features: string[];
}

export const POWER_MONTHLY_CEILING = 100000;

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
    price: 29,
    monthlyCredits: POWER_MONTHLY_CEILING,
    modes: MODES,
    features: [
      "Unlimited verdicts (fair use)",
      "The full frontier panel: GPT-5.1, Claude Opus 4.8, Gemini 3 Pro, DeepSeek V4 Pro",
      "All modes: Debate, Judge, Advisory Board",
      "Custom panel: choose which models deliberate",
      "Export any verdict as Markdown",
      "Unlimited history",
    ],
  },
  // No longer sold as a separate tier (single $29 Pro now carries everything
  // this used to gate) — kept defined, not deleted, so Tier stays a stable
  // 3-value type for anything still keyed on it (RevenueCat entitlement
  // constants, tier ranking, historical DB rows). Not offered on /pricing,
  // and /api/billing/checkout rejects it. See tierAllowsCustomPanel/Export
  // below, both now keyed on "not free" rather than "power" specifically.
  power: {
    id: "power",
    label: "Power",
    price: 29,
    monthlyCredits: POWER_MONTHLY_CEILING,
    modes: MODES,
    features: [
      "Everything in Pro",
      "Unlimited verdicts (fair use)",
      "Custom panel: choose which models deliberate",
      "Export any verdict as Markdown",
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
export const RC_ENTITLEMENT_POWER = "power";

const TIER_RANK: Record<Tier, number> = { free: 0, pro: 1, power: 2 };

/** Highest tier granted by a set of active RevenueCat entitlement identifiers. */
export function tierFromEntitlements(entitlementIds: string[]): Tier {
  let best: Tier = "free";
  for (const id of entitlementIds) {
    const t: Tier | undefined =
      id === RC_ENTITLEMENT_POWER ? "power" : id === RC_ENTITLEMENT_PRO ? "pro" : undefined;
    if (t && TIER_RANK[t] > TIER_RANK[best]) best = t;
  }
  return best;
}

/** The higher of two tiers — used to reconcile Stripe (web) vs RevenueCat (mobile). */
export function higherTier(a: Tier, b: Tier): Tier {
  return TIER_RANK[a] >= TIER_RANK[b] ? a : b;
}
