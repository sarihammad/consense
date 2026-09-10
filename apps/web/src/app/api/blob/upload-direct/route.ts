import { put } from "@vercel/blob";
import { ALLOWED_IMAGE_MIME_TYPES, tierAllowsImages, id as makeId, type Tier } from "@consense/core";
import { ensureUser, getUserId } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Vercel's Node.js functions cap request bodies at 4.5MB regardless of any
 * app-level policy — well under the 5MB MAX_IMAGE_BYTES the web upload route
 * enforces, because that one never routes bytes through a function at all
 * (browser uploads straight to Blob). Mobile can't use that client-upload
 * flow (@vercel/blob/client's upload() is browser-oriented, not RN-compatible
 * — confirmed, not assumed), so this route exists as the server-side
 * fallback: the mobile app compresses images before sending, and this is
 * the hard backstop in case it doesn't.
 */
const MAX_DIRECT_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * POST /api/blob/upload-direct — multipart/form-data with a "file" field.
 * Only mobile uses this (see apps/mobile's ImageAttach); web uploads straight
 * from the browser to Blob via /api/blob/upload instead, so a photo's bytes
 * never pass through this app's own server there. Multipart rather than a
 * raw body specifically because React Native's fetch has no reliable way to
 * stream a local file:// URI as a raw binary body — FormData with a
 * {uri, name, type} entry is the platform's actual supported upload pattern.
 */
export async function POST(req: Request): Promise<Response> {
  const userId = await getUserId();
  if (!userId) return Response.json({ error: "Sign in to attach images." }, { status: 401 });

  const user = await ensureUser(userId);
  if (!tierAllowsImages(user.tier as Tier)) {
    return Response.json({ error: "Attaching images is a Pro feature." }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") {
    return Response.json({ error: "Missing file." }, { status: 400 });
  }

  const contentType = file.type;
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(contentType)) {
    return Response.json({ error: "Unsupported file type." }, { status: 400 });
  }
  if (file.size === 0) {
    return Response.json({ error: "Empty upload." }, { status: 400 });
  }
  if (file.size > MAX_DIRECT_UPLOAD_BYTES) {
    return Response.json({ error: "Image too large." }, { status: 413 });
  }

  const ext = contentType.split("/")[1] ?? "bin";
  const bytes = await file.arrayBuffer();
  const blob = await put(`images/${userId}/${makeId("img")}.${ext}`, Buffer.from(bytes), {
    access: "private",
    contentType,
    addRandomSuffix: false,
  });

  return Response.json({ url: blob.url });
}
