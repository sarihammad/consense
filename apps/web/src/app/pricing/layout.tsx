import type { Metadata } from "next";
import { TIERS } from "@consense/core";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Try Consense free, then upgrade to Pro for $${TIERS.pro.price}/mo: every analysis mode, a custom AI panel, image questions and unlimited verdicts from GPT, Claude, Gemini and DeepSeek.`,
  alternates: { canonical: "/pricing" },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
