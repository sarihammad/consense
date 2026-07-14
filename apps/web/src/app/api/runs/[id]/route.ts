import { getRun } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/runs/:id — fetch a single run (used to hydrate a result view). */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(run);
}
