import { id as makeId } from "@consense/core";
import { getUserId } from "@/lib/session";
import { logEvent } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_NAME_LEN = 60;
const MAX_META_KEYS = 8;

/**
 * POST /api/track { name, meta? } — minimal internal product-analytics sink
 * (see db/schema.ts). Fire-and-forget from the client; never blocks or
 * surfaces errors to the caller — a lost event is fine, a broken UI isn't.
 */
export async function POST(req: Request): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json({ ok: true }); // no session yet — nothing to attribute this to

  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    meta?: Record<string, unknown>;
  };
  const name = (body.name ?? "").slice(0, MAX_NAME_LEN);
  if (!name) return Response.json({ ok: true });

  const meta =
    body.meta && typeof body.meta === "object"
      ? Object.fromEntries(Object.entries(body.meta).slice(0, MAX_META_KEYS))
      : undefined;

  await logEvent({ id: makeId("ev"), userId, name, meta });
  return Response.json({ ok: true });
}
