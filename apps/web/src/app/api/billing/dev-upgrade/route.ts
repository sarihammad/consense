import { TIERS, type Tier } from "@consensus/core";
import { getUserId } from "@/lib/session";
import { setStripeSubscription } from "@/lib/subscriptions";
import { billingConfigured } from "@/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/billing/dev-upgrade { tier } — simulates a Stripe subscription
 * directly through the same reconciliation path a real webhook would use. Only
 * enabled when Stripe is NOT configured, so the whole upgrade UX (including
 * its interaction with any RevenueCat mobile subscription) is testable
 * end-to-end without a Stripe account. Refuses to run once billing is real.
 */
export async function POST(req: Request): Promise<Response> {
  if (billingConfigured()) {
    return Response.json({ error: "use real checkout" }, { status: 400 });
  }
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });

  const { tier } = (await req.json().catch(() => ({}))) as { tier?: Tier };
  if (tier !== "free" && tier !== "pro" && tier !== "power") {
    return Response.json({ error: "invalid tier" }, { status: 400 });
  }

  await setStripeSubscription(userId, { tier, active: tier !== "free" });
  return Response.json({ tier, label: TIERS[tier].label });
}
