import { Redis } from "@upstash/redis";

/**
 * Per-IP monthly ceiling on anonymous (no Clerk session) free-tier usage.
 * The per-cookie credit system in session.ts costs nothing to reset — clear
 * cookies or open an incognito window and it's a fresh row with a fresh
 * grant — so this is the actual backstop against that, layered underneath
 * it rather than replacing it (signed-in and paid users are exempt; see the
 * call site in /api/ask). Set well above the per-user grant so a shared
 * office/campus/CGNAT IP with several genuine first-time visitors doesn't
 * get walled off after just one of them uses their own credits.
 *
 * Fully optional: with no Upstash KV configured, this never blocks — same
 * graceful-degradation pattern as ratelimit.ts.
 */

export const ANON_IP_MONTHLY_CEILING = 25;

let redis: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  return redis;
}

function monthKey(now = new Date()): string {
  return now.toISOString().slice(0, 7); // "YYYY-MM", UTC
}

function secondsUntilNextUtcMonth(now = new Date()): number {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0, 0));
  return Math.ceil((next.getTime() - now.getTime()) / 1000);
}

/**
 * Atomically spends `n` against this IP's pool for the current UTC month.
 * Returns false (and rolls back the spend) if it would exceed the ceiling.
 */
export async function consumeAnonIpCredits(
  ip: string,
  n: number,
  ceiling = ANON_IP_MONTHLY_CEILING
): Promise<boolean> {
  const r = getRedis();
  if (!r) return true;

  const key = `consense:anon_ip_credits:${ip}:${monthKey()}`;
  const spent = await r.incrby(key, n);
  if (spent === n) {
    // First spend of the month for this IP — start its TTL now.
    await r.expire(key, secondsUntilNextUtcMonth());
  }
  if (spent > ceiling) {
    await r.decrby(key, n); // don't count a rejected request against the pool
    return false;
  }
  return true;
}
