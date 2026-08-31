import { id as makeId } from "@consense/core";
import { getUserId } from "@/lib/session";
import { submitFeedback } from "@/lib/repo";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LEN = 2000;
const MAX_EMAIL_LEN = 254;

/**
 * POST /api/feedback { message, email? } — the footer feedback/testimonial
 * box. Stored in the DB rather than emailed: no new service, no domain
 * verification wait, and it's queryable the moment it lands. See
 * db/schema.ts's feedback table for how to read submissions back.
 */
export async function POST(req: Request): Promise<Response> {
  const rate = await checkRateLimit(clientIp(req));
  if (!rate.allowed) {
    return Response.json({ error: "Too many requests, try again shortly." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { message?: string; email?: string };
  const message = (body.message ?? "").trim().slice(0, MAX_MESSAGE_LEN);
  if (!message) return Response.json({ error: "message is required" }, { status: 400 });

  const email = body.email?.trim().slice(0, MAX_EMAIL_LEN) || undefined;
  const userId = await getUserId();

  await submitFeedback({ id: makeId("fb"), userId, message, email });
  return Response.json({ ok: true });
}
