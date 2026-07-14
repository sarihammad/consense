import { getUserId } from "@/lib/session";
import { listRuns } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/runs — the current session's run history. */
export async function GET(): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json([]);
  return Response.json(await listRuns(userId));
}
