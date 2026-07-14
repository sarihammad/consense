import { id as makeId } from "@consensus/core";
import { getUserId } from "@/lib/session";
import { getOutcome, getRun, recordOutcome } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID = ["worked", "didnt", "partial"] as const;

/** POST /api/runs/:id/outcome { result } — record how a verdict turned out. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });
  const run = await getRun(id);
  if (!run || !run.verdict) return Response.json({ error: "not found" }, { status: 404 });
  if (run.userId !== userId) return Response.json({ error: "forbidden" }, { status: 403 });

  const { result } = (await req.json().catch(() => ({}))) as { result?: string };
  if (!VALID.includes(result as (typeof VALID)[number])) {
    return Response.json({ error: "invalid result" }, { status: 400 });
  }

  await recordOutcome({
    id: makeId("oc"),
    runId: id,
    userId,
    result: result as (typeof VALID)[number],
    confidence: run.verdict.confidence,
  });
  return Response.json({ ok: true, result });
}

/** GET /api/runs/:id/outcome — the recorded outcome, if any. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;
  const oc = await getOutcome(id);
  return Response.json({ result: oc?.result ?? null });
}
