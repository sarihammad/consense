import { Webhook } from "svix";
import { db, schema } from "@/db/client";
import { eq } from "drizzle-orm";
import { ensureUser } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ClerkUserEvent {
  type: string;
  data: { id: string; email_addresses?: { email_address: string }[] };
}

/**
 * POST /api/webhooks/clerk — keeps our local users table (tier, credits,
 * subscription state) in sync with Clerk's identity records. Clerk is the
 * source of truth for who a user is; our DB only owns app-specific state, so
 * this webhook just creates the row (via ensureUser) and attaches email —
 * everything else defaults sensibly. Signature-verified with svix, the
 * library Clerk's webhooks are built on.
 */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return Response.json({ ignored: true });

  const body = await req.text();
  const headers = {
    "svix-id": req.headers.get("svix-id") ?? "",
    "svix-timestamp": req.headers.get("svix-timestamp") ?? "",
    "svix-signature": req.headers.get("svix-signature") ?? "",
  };

  let event: ClerkUserEvent;
  try {
    event = new Webhook(secret).verify(body, headers) as ClerkUserEvent;
  } catch (e) {
    return Response.json({ error: `signature: ${String(e)}` }, { status: 400 });
  }

  switch (event.type) {
    case "user.created": {
      await ensureUser(event.data.id);
      const email = event.data.email_addresses?.[0]?.email_address;
      if (email) {
        await db.update(schema.users).set({ email }).where(eq(schema.users.id, event.data.id));
      }
      break;
    }
    case "user.deleted": {
      await db.delete(schema.users).where(eq(schema.users.id, event.data.id));
      break;
    }
  }

  return Response.json({ received: true });
}
