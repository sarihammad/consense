import { TIERS, type Tier } from "@consensus/core";
import { getUserId } from "@/lib/session";
import { setUserTier } from "@/lib/repo";
import { billingConfigured } from "@/lib/billing";
import { db, schema } from "@/db/client";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/billing/dev-upgrade { tier } — sets the tier directly. Only enabled
 * when Stripe is NOT configured, so the upgrade UX is testable end-to-end in
 * local dev without a Stripe account. Refuses to run once billing is real.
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

  setUserTier(userId, tier);
  // Grant the new tier's credits immediately so the change is visible.
  db.update(schema.users)
    .set({ creditsRemaining: TIERS[tier].dailyCredits })
    .where(eq(schema.users.id, userId))
    .run();

  return Response.json({ tier, label: TIERS[tier].label });
}
