import type Stripe from "stripe";
import type { Tier } from "@consensus/core";
import { tierForPriceId, billingConfigured, stripe } from "@/lib/billing";
import { findUserByStripeCustomer, setStripeSubscription } from "@/lib/subscriptions";
import { setStripeCustomerId } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/billing/webhook — Stripe subscription lifecycle for the WEB rail
 * only. Updates just the Stripe-side columns; lib/subscriptions.ts reconciles
 * them with any active RevenueCat (mobile) subscription into the effective
 * tier. Signature-verified with STRIPE_WEBHOOK_SECRET.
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

  const applyByCustomer = async (customerId: string, tier: Tier, active: boolean) => {
    const user = await findUserByStripeCustomer(customerId);
    if (user) await setStripeSubscription(user.id, { tier, active });
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      const userId = s.metadata?.userId || s.client_reference_id || undefined;
      const tier = ((s.metadata?.plan as Tier) || "pro") as Tier;
      if (userId && typeof s.customer === "string") {
        await setStripeCustomerId(userId, s.customer);
        await setStripeSubscription(userId, {
          tier,
          active: true,
          customerId: s.customer,
          subscriptionId: s.subscription as string,
        });
      }
      break;
    }
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const price = sub.items.data[0]?.price?.id;
      const active = sub.status === "active" || sub.status === "trialing";
      await applyByCustomer(sub.customer as string, tierForPriceId(price), active);
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await applyByCustomer(sub.customer as string, "free", false);
      break;
    }
  }

  return Response.json({ received: true });
}
