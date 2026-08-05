import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — Consense",
  description:
    "Free, Pro, and Power tiers. Credits meter to real cost — Consensus is 1 credit, Judge and Board are 2, Debate is 3.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
