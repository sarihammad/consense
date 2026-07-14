import { slug as makeSlug } from "@consensus/core";
import { getRun, makePublic } from "@/lib/repo";
import { getUserId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/runs/:id/share — mint a public permalink for a verdict. */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params;
  const userId = await getUserId();
  const run = await getRun(id);
  if (!run) return Response.json({ error: "not found" }, { status: 404 });
  if (run.userId !== userId) return Response.json({ error: "forbidden" }, { status: 403 });

  const shareSlug = run.shareSlug ?? makeSlug();
  if (!run.shareSlug) await makePublic(id, shareSlug);
  return Response.json({ shareSlug, url: `/v/${shareSlug}` });
}
