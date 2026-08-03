import type { ModelDescriptor, ModelId } from "./types";

/**
 * The model registry. Adding a model to the panel is a matter of registering
 * one descriptor here — orchestration reads from this list and never hardcodes
 * model names. Swap ids/labels as new models ship without touching the pipeline.
 */
export const MODELS: ModelDescriptor[] = [
  {
    id: "gpt-5.1",
    provider: "openai",
    label: "GPT-5.1",
    short: "GPT",
    costWeight: 1,
    tier: "standard",
    enabled: true,
    color: "#10a37f",
  },
  {
    id: "claude-opus-4-8",
    provider: "anthropic",
    label: "Claude Opus 4.8",
    short: "Claude",
    costWeight: 1,
    tier: "standard",
    enabled: true,
    color: "#d97757",
  },
  {
    id: "gemini-3.1-pro-preview",
    provider: "google",
    label: "Gemini 3 Pro",
    short: "Gemini",
    costWeight: 1,
    tier: "standard",
    enabled: true,
    color: "#4285f4",
  },
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    label: "DeepSeek V4 Pro",
    short: "DeepSeek",
    costWeight: 1,
    tier: "standard",
    enabled: true,
    color: "#7c6cf6",
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: ModelId): ModelDescriptor | undefined {
  return BY_ID.get(id);
}

export function requireModel(id: ModelId): ModelDescriptor {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}

/** The default panel: every enabled standard model. */
export function defaultPanel(): ModelId[] {
  return MODELS.filter((m) => m.enabled && m.tier === "standard").map((m) => m.id);
}

/** The model that synthesizes the verdict. Kept separate on purpose. */
export const SYNTHESIZER_MODEL_ID: ModelId = "claude-opus-4-8";
