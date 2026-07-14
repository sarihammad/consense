import { tierFromEntitlements } from "@consensus/core";
import { setRevenueCatSubscription } from "@/lib/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/webhooks/revenuecat — the MOBILE subscription rail (VISION.md §5).
 * RevenueCat has no HMAC signature scheme like Stripe; instead you configure
 * an arbitrary "Authorization header" value in its dashboard, sent back
 * verbatim on every webhook call, which we compare against
 * REVENUECAT_WEBHOOK_SECRET.
 *
 * app_user_id is set to our OWN user id at Purchases.configure time on mobile
 * (see apps/mobile/src/revenuecat.ts), so it doubles as our primary key — no
 * separate account-linking step is needed. setRevenueCatSubscription
 * upserts the row if a purchase event ever races the first app request.
 *
 * We only ever grant/revoke access on the events that actually change
 * entitlement state. Notably CANCELLATION (auto-renew turned off) and
 * BILLING_ISSUE (grace period) do NOT end access — RevenueCat's own guidance
 * is to wait for EXPIRATION, since the user is still entitled until then.
 */

const GRANTS = new Set([
  "INITIAL_PURCHASE",
  "RENEWAL",
  "PRODUCT_CHANGE",
  "UNCANCELLATION",
  "NON_RENEWING_PURCHASE",
  "TRANSFER",
]);
const REVOKES = new Set(["EXPIRATION"]);

interface RevenueCatEvent {
  type: string;
  app_user_id: string;
  entitlement_ids?: string[];
}

export async function POST(req: Request): Promise<Response> {
  const expected = process.env.REVENUECAT_WEBHOOK_SECRET;
  if (!expected) return Response.json({ ignored: true });

  const got = req.headers.get("authorization");
  if (got !== expected) return Response.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { event?: RevenueCatEvent } | null;
  const event = body?.event;
  if (!event?.app_user_id) return Response.json({ error: "malformed event" }, { status: 400 });

  if (GRANTS.has(event.type)) {
    const tier = tierFromEntitlements(event.entitlement_ids ?? []);
    await setRevenueCatSubscription(event.app_user_id, {
      tier,
      active: tier !== "free",
      appUserId: event.app_user_id,
    });
  } else if (REVOKES.has(event.type)) {
    await setRevenueCatSubscription(event.app_user_id, { tier: "free", active: false });
  }
  // CANCELLATION / BILLING_ISSUE / SUBSCRIPTION_PAUSED: intentionally no-op.

  return Response.json({ received: true });
}
