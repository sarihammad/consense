import { TIERS, type Tier } from "@consense/core";
import { ensureUser, getUserId } from "@/lib/session";
import { setStripeCustomerId } from "@/lib/repo";
import { appUrl, billingConfigured, priceIdFor, stripe } from "@/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function randomLetters(n: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  return Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(
    ""
  );
}

/** POST /api/billing/checkout { plan } — start a Stripe Checkout for a paid tier. */
export async function POST(req: Request): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });

  const { plan } = (await req.json().catch(() => ({}))) as { plan?: Tier };
  if (plan !== "pro" && plan !== "power") {
    return Response.json({ error: "invalid plan" }, { status: 400 });
  }

  // No Stripe configured → tell the client to use the dev upgrade path.
  if (!billingConfigured()) {
    return Response.json({ devMode: true, plan });
  }

  const user = await ensureUser(userId);
  const price = priceIdFor(plan);
  if (!price) return Response.json({ error: `price not configured for ${plan}` }, { status: 500 });

  const s = stripe();
  let customerId = user.stripeCustomerId ?? undefined;
  if (!customerId) {
    const customer = await s.customers.create({ metadata: { userId } });
    customerId = customer.id;
    await setStripeCustomerId(userId, customerId);
  }

  const session = await s.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price, quantity: 1 }],
    client_reference_id: userId,
    metadata: { userId, plan },
    success_url: `${appUrl()}/pricing?upgraded=1`,
    cancel_url: `${appUrl()}/pricing`,
    // Collects nothing until a Tax Registration exists for the customer's
    // jurisdiction (Stripe Tax silently collects $0 with no registration,
    // rather than erroring) — see DEPLOY.md for the registration step.
    automatic_tax: { enabled: true },
    // Tags Checkout sessions from this flow for Dashboard analytics.
    integration_identifier: `consense-${randomLetters(8)}`,
    // Deliberately omit payment_method_types — Stripe picks eligible methods
    // dynamically from Dashboard settings, which maximizes conversion.
  });

  return Response.json({ url: session.url, tier: TIERS[plan].label });
}
