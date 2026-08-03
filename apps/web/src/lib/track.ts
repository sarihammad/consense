/**
 * Fire-and-forget client-side event log — see db/schema.ts's `events` table
 * for why this exists instead of shipping more features blind. `keepalive`
 * lets the request survive a navigation that happens right after firing.
 */
export function track(name: string, meta?: Record<string, unknown>): void {
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, meta }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* analytics must never throw into the caller */
  }
}
