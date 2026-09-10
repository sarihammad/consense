import { del } from "@vercel/blob";
import { IMAGE_RETENTION_DAYS } from "@consense/core";
import { clearRunImages, findRunsWithImagesOlderThan } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/cleanup-images — deletes attached-image blobs past
 * IMAGE_RETENTION_DAYS and clears the run's imageUrls. Scheduled daily (see
 * vercel.json); nothing in the product re-displays an image after the ask
 * that used it, so there's no reason to keep them longer — see
 * IMAGE_RETENTION_DAYS's own comment for the reasoning.
 *
 * Idempotent by construction: a row is only ever touched if imageUrls is
 * still non-null, so a missed or duplicate run just finds less (or nothing)
 * left to do, per Vercel's own guidance that cron delivery isn't exactly-once.
 */
export async function GET(req: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const cutoff = Math.floor(Date.now() / 1000) - IMAGE_RETENTION_DAYS * 24 * 60 * 60;
  const stale = await findRunsWithImagesOlderThan(cutoff);

  let deletedBlobs = 0;
  for (const run of stale) {
    try {
      if (run.imageUrls.length) {
        await del(run.imageUrls);
        deletedBlobs += run.imageUrls.length;
      }
      await clearRunImages(run.id);
    } catch (err) {
      // One bad blob/row shouldn't stop the rest of the sweep — it's picked
      // up again on the next scheduled run.
      console.error(`cleanup-images: failed for run ${run.id}:`, err);
    }
  }

  return Response.json({ runsProcessed: stale.length, deletedBlobs });
}
