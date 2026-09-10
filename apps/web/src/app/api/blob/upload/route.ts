import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, tierAllowsImages, type Tier } from "@consense/core";
import { ensureUser, getUserId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/blob/upload — issues short-lived client tokens for direct
 * browser-to-Blob uploads (image bytes never pass through this function,
 * only this small authorization step does — Vercel serverless functions cap
 * request bodies well under what a real photo can be). Pro-only, gated here
 * since this is the one place that actually grants upload capability;
 * /api/ask re-validates ownership of the resulting URLs independently.
 */
export async function POST(req: Request): Promise<Response> {
  const body = (await req.json()) as HandleUploadBody;

  try {
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        const userId = await getUserId();
        if (!userId) throw new Error("Sign in to attach images.");
        const user = await ensureUser(userId);
        if (!tierAllowsImages(user.tier as Tier)) {
          throw new Error("Attaching images is a Pro feature.");
        }
        return {
          allowedContentTypes: ALLOWED_IMAGE_MIME_TYPES,
          maximumSizeInBytes: MAX_IMAGE_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(json);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
