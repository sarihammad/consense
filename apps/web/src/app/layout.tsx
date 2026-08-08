import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Link from "next/link";
import "@fontsource/lato/300.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/700.css";
import "@fontsource/lato/900.css";
import { Header } from "@/components/Header";
import { clerkConfigured } from "@/lib/auth";
import { appUrl } from "@/lib/url";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: "Consense — Big decisions deserve more than one opinion",
  description:
    "Consense fans your question out to the best AI models, then synthesizes one trustworthy verdict — with a confidence score, where they agreed, and where they didn't.",
  openGraph: {
    title: "Consense — Big decisions deserve more than one opinion",
    description:
      "One question, every top model, one trustworthy verdict — with a calibrated confidence score.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5">
          <Header />
          <main className="flex-1 pb-24">{children}</main>
          <footer className="flex flex-col items-center gap-2 py-8 text-center text-xs text-slate-600">
            <span>Consense · a decision engine · answers are AI-generated, verify before acting</span>
            <span className="flex items-center gap-3">
              <Link href="/terms" className="hover:text-slate-400 hover:underline">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-slate-400 hover:underline">
                Privacy
              </Link>
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}

/**
 * ClerkProvider throws if rendered without a publishable key, so it's only
 * mounted when Clerk is actually configured — the app runs fine without it,
 * using the anonymous session (see middleware.ts / lib/session.ts).
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  if (clerkConfigured()) {
    return (
      <ClerkProvider
        appearance={{ variables: { colorPrimary: "#6d5efc", colorBackground: "#0f1219" } }}
      >
        <Shell>{children}</Shell>
      </ClerkProvider>
    );
  }
  return <Shell>{children}</Shell>;
}
