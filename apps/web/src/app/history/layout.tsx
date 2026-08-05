import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "History — Consense",
  robots: { index: false }, // personal to each session/account, not for search
};

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
