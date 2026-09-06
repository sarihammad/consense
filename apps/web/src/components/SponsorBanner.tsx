"use client";

import { useEffect, useState } from "react";

const DISMISS_KEY = "consense:sponsor-banner-dismissed:promptkit-v1";

/**
 * A sticky bottom bar, not a quiet footer line — meant to actually be seen.
 * Dismissible and remembered per-browser via localStorage; defaults to
 * visible (matching the server-rendered markup, so there's no hydration
 * mismatch) and hides shortly after mount if this browser already
 * dismissed it before.
 */
export function SponsorBanner() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") setDismissed(true);
    } catch {
      // Storage unavailable (private mode, etc.) — just leave it visible.
    }
  }, []);

  if (dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Nothing to do — it'll just show again next visit.
    }
  }

  return (
    <>
      {/* Reserves space in normal flow so the fixed bar never covers the
          last bit of real content when the page is scrolled to the bottom. */}
      <div className="h-16 sm:h-12" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand/40 bg-brand text-white shadow-[0_-4px_16px_rgba(0,0,0,0.35)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3">
          <span className="hidden shrink-0 text-[11px] font-medium tracking-wider uppercase opacity-80 sm:inline">
            Our sponsor
          </span>
          <p className="min-w-0 flex-1 text-sm leading-snug">
            <a
              href="https://www.promptkit.shop"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2 hover:opacity-90"
            >
              PromptKit
            </a>{" "}
            — discover, save, and run expertly crafted prompts and AI
            workflows.
          </p>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss"
            className="shrink-0 rounded-full px-2 py-1 text-lg leading-none opacity-80 hover:opacity-100"
          >
            &times;
          </button>
        </div>
      </div>
    </>
  );
}
