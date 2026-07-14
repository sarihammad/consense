import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * IP-based rate limiting — defense-in-depth *underneath* the per-user credit
 * system, not a replacement for it. Credits are keyed to a session (cookie or
 * Clerk user id), which costs nothing to reset by clearing cookies or opening
 * an incognito window; this catches that specific bypass by capping requests
 * per IP address regardless of how many sessions someone burns through.
 *
 * Fully optional: with no Upstash KV configured, `checkRateLimit` always
 * allows — same graceful-degradation pattern as every other integration here.
 */

let limiter: Ratelimit | null | undefined;

function getLimiter(): Ratelimit | null {
  if (limiter !== undefined) return limiter;
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    limiter = null;
    return limiter;
  }
  limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    // 20 requests per 10 minutes per IP — loose enough for a shared office
    // NAT, tight enough to blunt a script burning through anonymous sessions.
    limiter: Ratelimit.slidingWindow(20, "10 m"),
    prefix: "consensus:ratelimit:ask",
  });
  return limiter;
}

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const rl = getLimiter();
  if (!rl) return { allowed: true };

  const { success, reset } = await rl.limit(ip);
  if (success) return { allowed: true };
  return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((reset - Date.now()) / 1000)) };
}

/** Best-effort client IP from the headers Vercel (and most proxies) set. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
