import { computeReliability } from "@/lib/calibration";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/calibration — reliability-by-confidence data (the trust signal). */
export async function GET(): Promise<Response> {
  return Response.json(await computeReliability());
}
