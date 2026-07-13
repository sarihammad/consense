"use client";

import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

/**
 * Only ever mounted when /api/me reports auth === "clerk" (see Header.tsx),
 * which is only true when layout.tsx actually rendered <ClerkProvider> —
 * both checks read the same env vars, so this never mounts without a provider
 * in the tree (Clerk's hooks throw outside one).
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
        <SignInButton mode="modal">
          <button className="chip border-ink-line text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200">
            Sign in
          </button>
        </SignInButton>
      </SignedOut>
    </>
  );
}
