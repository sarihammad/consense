"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthControls } from "./AuthControls";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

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
  const [open, setOpen] = useState(false);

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

  const links = [
    ...(me?.signedIn ? [{ href: "/history", label: "History" }] : []),
    { href: "/pricing", label: "Pricing" },
  ];
  const linkCls =
    "text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-800 dark:hover:text-slate-200";

  return (
    <header className="relative py-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="group flex items-center" onClick={() => setOpen(false)}>
          <Wordmark size={22} className="text-[15px] font-semibold tracking-tight" />
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          <div className="hidden items-center gap-4 sm:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={linkCls}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            {isPro && me && (
              <span
                className="chip border-brand/40 bg-brand/15 text-brand-text dark:text-brand-soft"
                title="Your plan"
              >
                <span className="font-semibold">{me.label}</span>
              </span>
            )}
            {me?.auth === "clerk" && <AuthControls />}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-line text-slate-600 dark:text-slate-400 sm:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                {open ? <path d="M3 3l12 12M15 3L3 15" /> : <path d="M2 4.5h14M2 9h14M2 13.5h14" />}
              </svg>
            </button>
          </div>
        </nav>
      </div>

      {open && (
        <nav className="mt-3 flex flex-col gap-1 rounded-xl border border-ink-line px-4 py-2 text-sm sm:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`${linkCls} py-2.5`}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
