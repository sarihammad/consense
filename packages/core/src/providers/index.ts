import type { ImageInput, ModelDescriptor } from "../types";
import { mockAnswer, mockEmbed } from "./mock";
import { keyFor, liveComplete, liveEmbed } from "./live";

/**
 * Provider router. Picks the live adapter when a key is present for the model's
 * provider, otherwise falls back to the mock provider. `CONSENSE_FORCE_MOCK=1`
 * forces mock everywhere (useful for tests/CI). Neither the orchestrator nor the
 * UI knows or cares which path served a given answer.
 */

function forceMock(): boolean {
  return process.env.CONSENSE_FORCE_MOCK === "1";
}

export function isLive(model: ModelDescriptor): boolean {
  return !forceMock() && Boolean(keyFor(model.provider));
}

/**
 * Return the raw completion text for a model given a prompt. In mock mode this
 * synthesizes the JSON contract directly so the parser downstream is exercised
 * identically to the live path.
 */
export async function complete(
  model: ModelDescriptor,
  prompt: string,
  images: ImageInput[] = []
): Promise<string> {
  if (isLive(model)) {
    const key = keyFor(model.provider)!;
    return liveComplete(model, prompt, key, images);
  }
  // Mock: derive a structured answer from the question embedded in the prompt.
  const question = extractQuestion(prompt);
  const a = mockAnswer(model, question);
  // Simulate realistic, staggered latency so the streaming UI feels alive.
  await sleep(400 + Math.floor(Math.random() * 1600));
  return JSON.stringify(a);
}

/** Embed texts; real embeddings if an OpenAI key exists, else deterministic mock. */
export async function embed(texts: string[]): Promise<number[][]> {
  const key = !forceMock() ? process.env.OPENAI_API_KEY : undefined;
  if (key) {
    try {
      return await liveEmbed(texts, key);
    } catch {
      /* fall through to mock on any embedding failure */
    }
  }
  return texts.map((t) => mockEmbed(t));
}

function extractQuestion(prompt: string): string {
  const m = prompt.match(/QUESTION:\s*\n([\s\S]*?)\n\n/);
  return m ? m[1]!.trim() : prompt.slice(0, 400);
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
