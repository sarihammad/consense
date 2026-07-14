/**
 * The app's own public URL, used for Stripe redirects, share links, and page
 * metadata. Prefers an explicit APP_URL (custom domains, local overrides),
 * then Vercel's automatically-injected production URL, so a fresh deploy
 * needs zero manual configuration for this.
 */
export function appUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
