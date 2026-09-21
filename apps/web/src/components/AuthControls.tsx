"use client";

import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

/**
 * Only ever mounted when /api/me reports auth === "clerk" (see Header.tsx),
 * which is only true when layout.tsx actually rendered <ClerkProvider> —
 * both checks read the same env vars, so this never mounts without a provider
 * in the tree (Clerk's hooks throw outside one).
 *
 * Sign in/up link to the dedicated /sign-in, /sign-up pages rather than
 * Clerk's mode="modal" — a full page picks up clerkAppearance.ts properly;
 * the in-context modal only ever inherited the bare minimum from
 * ClerkProvider and looked like an unstyled overlay bleeding through the
 * dimmed homepage behind it.
 */
export function AuthControls() {
  return (
    <>
      <SignedIn>
        <div className="flex items-center">
          {/* A Tailwind className here loses a specificity fight against
              Clerk's own internal styles — the style-object form is the one
              Clerk's docs guarantee wins, so the avatar comes out looking
              like a nav-height icon instead of Clerk's default (much
              larger) size. */}
          <UserButton
            appearance={{
              elements: { avatarBox: { width: "1.5rem", height: "1.5rem" } },
            }}
            afterSignOutUrl="/"
          />
        </div>
      </SignedIn>
      <SignedOut>
        <Link
          href="/sign-in"
          className="chip border-ink-line text-slate-600 dark:text-slate-400 transition-colors hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200"
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className="chip border-brand/40 bg-brand/10 text-brand-text dark:text-brand-soft transition-colors hover:bg-brand/20"
        >
          Sign up
        </Link>
      </SignedOut>
    </>
  );
}
