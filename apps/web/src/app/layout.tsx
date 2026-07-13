import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: "Consensus — Don't ask one AI. Ask all of them.",
  description:
    "Consensus fans your question out to the best AI models, then synthesizes one trustworthy verdict — with a confidence score, where they agreed, and where they didn't.",
  openGraph: {
    title: "Consensus — Don't ask one AI. Ask all of them.",
    description:
      "One question, every top model, one trustworthy verdict — with a calibrated confidence score.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5">
          <Header />
          <main className="flex-1 pb-24">{children}</main>
          <footer className="py-8 text-center text-xs text-slate-600">
            Consensus · a decision engine · answers are AI-generated, verify before acting
          </footer>
        </div>
      </body>
    </html>
  );
}
