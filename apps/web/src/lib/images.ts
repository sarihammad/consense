import { get } from "@vercel/blob";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES, type ImageInput } from "@consense/core";

/**
 * Fetches attached images from Blob storage once and base64-encodes them, so
 * every panelist call reuses the same bytes instead of each provider adapter
 * re-fetching independently (see orchestrator.ts's RunContext.images).
 *
 * Uses the Blob SDK's own `get`, not a raw fetch on the client-supplied URL —
 * it resolves against the store the server's own token has access to, so an
 * arbitrary external URL can't be smuggled in and fetched server-side. A
 * missing or unreadable image is dropped rather than failing the whole ask;
 * the panel just reasons from whatever did resolve.
 */
export async function fetchImages(urls: string[]): Promise<ImageInput[]> {
  const results = await Promise.allSettled(
    urls.map(async (url): Promise<ImageInput | null> => {
      const result = await get(url, { access: "private" });
      if (!result || result.statusCode !== 200) return null;
      if (!ALLOWED_IMAGE_MIME_TYPES.includes(result.blob.contentType)) return null;
      if (result.blob.size > MAX_IMAGE_BYTES) return null;

      const chunks: Uint8Array[] = [];
      const reader = result.stream.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
      }
      const base64 = Buffer.concat(chunks).toString("base64");
      return { mimeType: result.blob.contentType, base64 };
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<ImageInput | null> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((v): v is ImageInput => v !== null);
}
