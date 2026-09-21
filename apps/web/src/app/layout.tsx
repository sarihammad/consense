import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Link from "next/link";
import "@fontsource/lato/300.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/700.css";
import "@fontsource/lato/900.css";
import { ComingSoonChips } from "@/components/ComingSoonChips";
import { FeedbackBox } from "@/components/FeedbackBox";
import { Header } from "@/components/Header";
import { SponsorBanner } from "@/components/SponsorBanner";
import { Wordmark } from "@/components/Wordmark";
import { clerkConfigured } from "@/lib/auth";
import { clerkAppearance } from "@/lib/clerkAppearance";
import { themeInitScript } from "@/lib/theme";
import { SITE_DESCRIPTION, SITE_URL, jsonLd, organizationLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Consense: Ask 4 AI Models at Once, Get One Clear Verdict",
    template: "%s · Consense",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "compare AI models",
    "ChatGPT vs Claude vs Gemini",
    "multiple AI answers",
    "AI decision making",
    "AI second opinion",
    "multi-LLM",
    "AI consensus",
    "decision helper",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Consense: Ask 4 AI Models at Once, Get One Clear Verdict",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "Consense",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Consense: Ask 4 AI Models at Once, Get One Clear Verdict",
    description: SITE_DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Blocking: must run before first paint so the page never flashes
            the wrong theme (see lib/theme.ts). */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationLd) }}
        />
      </head>
      <body className="font-sans">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-5">
          <Header />
          <main className="flex-1 pb-24">{children}</main>
          <footer className="mt-16 border-t border-ink-line py-10 text-sm">
            <div className="grid gap-8 sm:grid-cols-3">
              <div>
                <Wordmark className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-300" />
                <p className="mt-2 max-w-[22ch] text-xs leading-relaxed text-slate-400 dark:text-slate-600">
                  One question, every top model, one auditable verdict.
                </p>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
                  Product
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-500 dark:text-slate-500">
                  <li>
                    <Link href="/#how-it-works" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      How it works
                    </Link>
                  </li>
                  <li>
                    <Link href="/#examples" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      Examples
                    </Link>
                  </li>
                  <li>
                    <Link href="/decisions" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      Decision guides
                    </Link>
                  </li>
                  <li>
                    <Link href="/pricing" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link href="/history" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      History
                    </Link>
                  </li>
                  <li>
                    <FeedbackBox />
                  </li>
                </ul>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
                  Legal
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-500 dark:text-slate-500">
                  <li>
                    <Link href="/terms" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      Terms
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
                      Privacy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-10 border-t border-ink-line pt-8 text-center">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
                Consense, natively
              </div>
              <div className="mt-3">
                <ComingSoonChips />
              </div>
            </div>
            <p className="mt-8 text-center text-[11px] text-slate-300 dark:text-slate-700">
              Consense · a decision engine · answers are AI-generated, verify before acting
            </p>
          </footer>
        </div>

        <SponsorBanner />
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
      <ClerkProvider appearance={clerkAppearance}>
        <Shell>{children}</Shell>
      </ClerkProvider>
    );
  }
  return <Shell>{children}</Shell>;
}
