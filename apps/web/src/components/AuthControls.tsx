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
        <UserButton
          appearance={{ elements: { avatarBox: "h-6 w-6" } }}
          afterSignOutUrl="/"
        />
      </SignedIn>
      <SignedOut>
        <Link
          href="/sign-in"
          className="chip border-ink-line text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className="chip border-brand/40 bg-brand/10 text-brand-soft transition-colors hover:bg-brand/20"
        >
          Sign up
        </Link>
      </SignedOut>
    </>
  );
}
