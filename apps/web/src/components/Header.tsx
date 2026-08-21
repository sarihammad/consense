"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthControls } from "./AuthControls";

interface Me {
  tier: string;
  label?: string;
  creditsRemaining: number;
  monthlyCredits?: number;
  auth: "clerk" | "anonymous";
  signedIn: boolean;
}

/** Top bar: wordmark, credits pill, tier + nav. */
export function Header() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/me")
        .then((r) => r.json())
        .then((d) => alive && setMe(d))
        .catch(() => {});
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("consense:refresh", load);
    return () => {
      alive = false;
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("consense:refresh", load);
    };
  }, []);

  const isPro = me && me.tier !== "free";
  // A free visitor who hasn't asked anything yet reads better as "N free"
  // than "N left" — "left" implies they've already spent some.
  const untouched = me && !isPro && me.creditsRemaining >= (me.monthlyCredits ?? me.creditsRemaining);
  const creditsLabel = me
    ? me.creditsRemaining >= 100000
      ? "∞ left"
      : isPro
        ? `${me.creditsRemaining} left`
        : untouched
          ? `${me.creditsRemaining} free`
          : `${me.creditsRemaining} left`
    : "";

  return (
    <header className="flex flex-wrap items-center justify-between gap-y-2 py-5">
      <Link href="/" className="group flex items-center">
        <span className="text-[15px] font-semibold tracking-tight">Consense</span>
      </Link>

      <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm">
        {/* Links wrap independently of the actions cluster below — on a
            narrow screen it's these two that should give way, never the
            credits pill splitting from the avatar/sign-in buttons next to it. */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Anonymous history is real (tied to the session cookie) but
              fragile and low-value to advertise to a cold visitor —
              surfaced once there's an actual account behind it. */}
          {me?.signedIn && (
            <Link href="/history" className="text-slate-400 transition-colors hover:text-slate-200">
              History
            </Link>
          )}
          <Link href="/pricing" className="text-slate-400 transition-colors hover:text-slate-200">
            Pricing
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          {me && (
            <span
              className={`chip ${
                isPro
                  ? "border-brand/40 bg-brand/15 text-brand-soft"
                  : "border-ink-line text-slate-400"
              }`}
              title="Verdicts remaining this month"
            >
              {isPro && <span className="font-semibold">{me.label}</span>}
              {creditsLabel}
            </span>
          )}
          {me?.auth === "clerk" && <AuthControls />}
        </div>
      </nav>
    </header>
  );
}
