import type Stripe from "stripe";
import { tierForPriceId, billingConfigured, stripe } from "@/lib/billing";
import { findUserByCustomer, setStripeIds, setUserTier } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/billing/webhook — Stripe subscription lifecycle. Maps the active
 * price to a tier and updates the user. Signature-verified with
 * STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: Request): Promise<Response> {
  if (!billingConfigured()) return Response.json({ ignored: true });

  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const body = await req.text();

  let event: Stripe.Event;
  try {
    if (!sig || !secret) throw new Error("missing signature/secret");
    event = stripe().webhooks.constructEvent(body, sig, secret);
  } catch (e) {
    return Response.json({ error: `signature: ${String(e)}` }, { status: 400 });
  }

  const applyTier = (customerId: string, tier: string) => {
    const user = findUserByCustomer(customerId);
    if (user) setUserTier(user.id, tier);
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      const userId = s.metadata?.userId || s.client_reference_id || undefined;
      const tier = (s.metadata?.plan as string) || "pro";
      if (userId && typeof s.customer === "string") {
        setStripeIds(userId, { customerId: s.customer, subscriptionId: s.subscription as string });
        setUserTier(userId, tier);
      }
      break;
    }
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const price = sub.items.data[0]?.price?.id;
      applyTier(sub.customer as string, tierForPriceId(price));
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      applyTier(sub.customer as string, "free");
      break;
    }
  }

  return Response.json({ received: true });
}
