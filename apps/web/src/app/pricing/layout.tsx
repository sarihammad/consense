import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — Consense",
  description:
    "Free to try, then one Pro plan at $29/mo — every mode, a custom model panel, unlimited verdicts.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
