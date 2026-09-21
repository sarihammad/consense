import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/subscribe { email, company? } — newsletter signup, stored as a
 * contact in a Resend audience. `company` is a honeypot: real visitors never
 * fill it, bots usually do, so those get a silent fake success.
 */
export async function POST(req: Request): Promise<Response> {
  const rate = await checkRateLimit(clientIp(req));
  if (!rate.allowed) {
    return Response.json({ error: "Too many requests, try again shortly." }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { email?: string; company?: string };
  if (body.company) return Response.json({ ok: true });

  const email = (body.email ?? "").trim().toLowerCase().slice(0, 254);
  if (!EMAIL_RE.test(email)) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const audience = process.env.RESEND_AUDIENCE_ID;
  if (!key || !audience) {
    return Response.json({ error: "Signup is unavailable right now." }, { status: 503 });
  }

  const res = await fetch(`https://api.resend.com/audiences/${audience}/contacts`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, unsubscribed: false }),
  });
  if (!res.ok) {
    console.error("subscribe: resend failed", res.status);
    return Response.json({ error: "Couldn't subscribe, try again." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
