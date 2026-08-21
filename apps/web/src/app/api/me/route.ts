import { TIERS, type Tier } from "@consense/core";
import { clerkConfigured, ensureUser, getUserId, isSignedIn } from "@/lib/session";
import { billingConfigured } from "@/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function providerMode(): "live" | "mock" {
  if (process.env.CONSENSE_FORCE_MOCK === "1") return "mock";
  const anyKey =
    process.env.OPENAI_API_KEY ||
    process.env.ANTHROPIC_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.DEEPSEEK_API_KEY;
  return anyKey ? "live" : "mock";
}

/** GET /api/me — current session's tier, remaining credits, and runtime mode. */
export async function GET(): Promise<Response> {
  const userId = await getUserId();
  const base = {
    providerMode: providerMode(),
    billing: billingConfigured(),
    auth: clerkConfigured() ? "clerk" : "anonymous",
    signedIn: await isSignedIn(),
  };
  if (!userId) {
    return Response.json({ tier: "free", creditsRemaining: TIERS.free.monthlyCredits, ...base });
  }
  const user = await ensureUser(userId);
  const tier = user.tier as Tier;
  return Response.json({
    tier,
    label: TIERS[tier].label,
    creditsRemaining: user.creditsRemaining,
    monthlyCredits: TIERS[tier].monthlyCredits,
    stripeActive: user.stripeActive,
    revenueCatActive: user.revenueCatActive,
    ...base,
  });
}
