import Stripe from "stripe";
import { ensureUser, getUserId } from "@/lib/session";
import { appUrl, billingConfigured, stripe } from "@/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/billing/portal — open the Stripe customer portal to manage billing. */
export async function POST(): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });
  if (!billingConfigured()) return Response.json({ devMode: true });

  const user = await ensureUser(userId);
  if (!user.stripeCustomerId) return Response.json({ error: "no customer" }, { status: 400 });

  try {
    const session = await stripe().billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl()}/pricing`,
    });
    return Response.json({ url: session.url });
  } catch (err) {
    const message =
      err instanceof Stripe.errors.StripeError ? err.message : "Billing portal unavailable.";
    console.error("portal error:", err);
    return Response.json({ error: message }, { status: 502 });
  }
}
