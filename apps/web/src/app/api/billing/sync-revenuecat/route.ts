import { tierFromEntitlements } from "@consense/core";
import { getUserId } from "@/lib/session";
import { setRevenueCatSubscription } from "@/lib/subscriptions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/billing/sync-revenuecat — called by the mobile app immediately
 * after a purchase completes, so the UI reflects the upgrade without waiting on
 * webhook delivery latency. Critically, this does NOT trust the client's
 * purchase result: it re-fetches the subscriber record from RevenueCat's REST
 * API using the secret API key and derives entitlements from THAT — the
 * webhook and this endpoint are the only two ways a tier is ever granted.
 */
export async function POST(): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });

  const secret = process.env.REVENUECAT_SECRET_API_KEY;
  if (!secret) return Response.json({ error: "revenuecat not configured" }, { status: 400 });

  const res = await fetch(
    `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`,
    { headers: { authorization: `Bearer ${secret}` } }
  );
  if (!res.ok) {
    return Response.json({ error: `revenuecat lookup failed (${res.status})` }, { status: 502 });
  }

  const data = (await res.json()) as {
    subscriber?: { entitlements?: Record<string, { expires_date: string | null }> };
  };
  const now = Date.now();
  const activeEntitlements = Object.entries(data.subscriber?.entitlements ?? {})
    .filter(([, e]) => !e.expires_date || new Date(e.expires_date).getTime() > now)
    .map(([id]) => id);

  const tier = tierFromEntitlements(activeEntitlements);
  await setRevenueCatSubscription(userId, { tier, active: tier !== "free", appUserId: userId });

  return Response.json({ tier, entitlements: activeEntitlements });
}
