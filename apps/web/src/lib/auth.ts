/**
 * Whether real Clerk auth is configured. Gated purely on env vars so the app
 * runs standalone (anonymous cookie session, see lib/session.ts) with zero
 * external accounts, and upgrades to real auth the moment keys are present —
 * the same graceful-degradation pattern used for Stripe and RevenueCat.
 */
export function clerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
}
