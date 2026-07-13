import type { Mode } from "./types";
import { MODES } from "./types";

/** Subscription tiers (VISION.md §7). Stripe price IDs are layered on in the app. */
export type Tier = "free" | "pro" | "power";

export interface TierDef {
  id: Tier;
  label: string;
  /** Monthly price in USD; 0 for free. */
  price: number;
  /** Daily credit grant. Power is a very high fair-use ceiling. */
  dailyCredits: number;
  /** Which deliberation modes this tier can use. */
  modes: Mode[];
  /** Marketing bullet points for the pricing page. */
  features: string[];
}

export const POWER_DAILY_CEILING = 100000;

export const TIERS: Record<Tier, TierDef> = {
  free: {
    id: "free",
    label: "Free",
    price: 0,
    dailyCredits: 5,
    modes: ["consensus"],
    features: [
      "5 Consensus queries / day",
      "The 4-model standard panel",
      "Shareable verdicts",
      "7-day history",
    ],
  },
  pro: {
    id: "pro",
    label: "Pro",
    price: 15,
    dailyCredits: 100,
    modes: MODES,
    features: [
      "100 queries / day",
      "All modes — Debate, Judge, Board",
      "Choose your panel",
      "Follow-up questions",
      "Unlimited history",
    ],
  },
  power: {
    id: "power",
    label: "Power",
    price: 29,
    dailyCredits: POWER_DAILY_CEILING,
    modes: MODES,
    features: [
      "Unlimited queries (fair use)",
      "Everything in Pro",
      "Priority models",
      "API access",
    ],
  },
};

export function tierAllowsMode(tier: Tier, mode: Mode): boolean {
  return TIERS[tier].modes.includes(mode);
}

export function dailyCreditsFor(tier: Tier): number {
  return TIERS[tier].dailyCredits;
}
