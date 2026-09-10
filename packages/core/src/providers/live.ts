import type { ModelDescriptor } from "../types";

/**
 * Live provider adapters. Direct REST calls (no SDK dependency) so the package
 * stays light and provider-version churn stays out of the build. Each function
 * takes a prompt and returns raw completion text; the orchestrator parses the
 * JSON contract out of it. Only reached when the relevant key env var is set.
 */

/** The literal model string to send over the wire — `apiModelId` when a
 *  provider has renamed/retired `id` out from under a stable internal id. */
function wireModel(model: ModelDescriptor): string {
  return model.apiModelId ?? model.id;
}

export function keyFor(provider: ModelDescriptor["provider"]): string | undefined {
  switch (provider) {
    case "openai":
      return process.env.OPENAI_API_KEY;
    case "anthropic":
      return process.env.ANTHROPIC_API_KEY;
    case "google":
      return process.env.GOOGLE_API_KEY;
    case "deepseek":
      return process.env.DEEPSEEK_API_KEY;
  }
}

async function openai(model: ModelDescriptor, prompt: string, key: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: wireModel(model),
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`openai ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as any;
  return json.choices?.[0]?.message?.content ?? "";
}

async function anthropic(model: ModelDescriptor, prompt: string, key: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: wireModel(model),
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
      // Server-executed search: Claude decides per-question whether it needs
      // it (see prompts.ts), so this doesn't cost anything on most calls.
      // max_uses caps the worst case for a single panelist call.
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
    }),
  });
  if (!res.ok) throw new Error(`anthropic ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as any;
  // content is a mix of block types when search runs (text, server_tool_use,
  // web_search_tool_result) — only text blocks have .text, so this already
  // skips the rest.
  return json.content?.map((b: any) => b.text ?? "").join("") ?? "";
}

async function google(model: ModelDescriptor, prompt: string, key: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${wireModel(model)}:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`google ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as any;
  return json.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") ?? "";
}

async function deepseek(model: ModelDescriptor, prompt: string, key: string): Promise<string> {
  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: wireModel(model),
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`deepseek ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as any;
  return json.choices?.[0]?.message?.content ?? "";
}

export async function liveComplete(model: ModelDescriptor, prompt: string, key: string): Promise<string> {
  switch (model.provider) {
    case "openai":
      return openai(model, prompt, key);
    case "anthropic":
      return anthropic(model, prompt, key);
    case "google":
      return google(model, prompt, key);
    case "deepseek":
      return deepseek(model, prompt, key);
  }
}

/** Real embeddings via OpenAI when available; caller falls back to mockEmbed. */
export async function liveEmbed(texts: string[], key: string): Promise<number[][]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: "text-embedding-3-small", input: texts }),
  });
  if (!res.ok) throw new Error(`openai embeddings ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as any;
  return json.data.map((d: any) => d.embedding as number[]);
}
