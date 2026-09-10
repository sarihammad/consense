import type { ImageInput } from "../types";

/**
 * Pure per-provider request-shape builders, split out from live.ts so they're
 * unit-testable without a network call. Each provider has its own multimodal
 * message shape; DeepSeek's Chat Completions API is OpenAI-compatible, so it
 * reuses openaiUserContent rather than duplicating it.
 *
 * Confirmed against each provider's current docs (2026-09) rather than
 * assumed — Google in particular has a newer "Interactions" API with a
 * different shape; this targets the generateContent endpoint Consense
 * already uses for text, which supports images via its own inline_data part.
 */

/** OpenAI/DeepSeek: a plain string when there's nothing to attach (unchanged
 *  from the text-only shape already in production), else a content-block array. */
export function openaiUserContent(
  prompt: string,
  images: ImageInput[] = []
): string | Array<{ type: string; text?: string; image_url?: { url: string } }> {
  if (images.length === 0) return prompt;
  return [
    { type: "text", text: prompt },
    ...images.map((img) => ({
      type: "image_url",
      image_url: { url: `data:${img.mimeType};base64,${img.base64}` },
    })),
  ];
}

export function anthropicUserContent(
  prompt: string,
  images: ImageInput[] = []
): string | Array<Record<string, unknown>> {
  if (images.length === 0) return prompt;
  return [
    // Images before the text block, per Anthropic's own vision examples —
    // the model reads content blocks in order, so this reads most naturally
    // as "here's the image, now the question about it".
    ...images.map((img) => ({
      type: "image",
      source: { type: "base64", media_type: img.mimeType, data: img.base64 },
    })),
    { type: "text", text: prompt },
  ];
}

export function googleParts(
  prompt: string,
  images: ImageInput[] = []
): Array<Record<string, unknown>> {
  return [
    { text: prompt },
    ...images.map((img) => ({ inline_data: { mime_type: img.mimeType, data: img.base64 } })),
  ];
}
