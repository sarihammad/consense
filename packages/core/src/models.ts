import type { ModelDescriptor, ModelId } from "./types";

/**
 * The model registry. Adding a model to the panel is a matter of registering
 * one descriptor here — orchestration reads from this list and never hardcodes
 * model names. Swap ids/labels as new models ship without touching the pipeline.
 *
 * Two panels: "standard" is the full frontier lineup (Pro, and any custom
 * panel a Pro user builds). "lite" is a faster/cheaper lineup from the same
 * four labs, used by default on Free — same independent-panel mechanism,
 * lower cost per verdict. See tiers.ts's modelTierFor().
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
    // DeepSeek retired the separate V4 Pro model (Sept 14, 2026) — requests
    // get silently rerouted to Flash and billed at Flash price regardless,
    // so there's no longer a distinct frontier DeepSeek model to point at.
    // Kept as "deepseek-v4-pro" internally (not renamed to match) so historical
    // runs still resolve a label/color for it; apiModelId carries the real,
    // current, vision-capable model over the wire. See deepseek-v4-flash below —
    // both entries now genuinely point at the same underlying model.
    id: "deepseek-v4-pro",
    apiModelId: "deepseek-flash",
    provider: "deepseek",
    label: "DeepSeek Flash",
    short: "DeepSeek",
    costWeight: 1,
    tier: "standard",
    enabled: true,
    color: "#7c6cf6",
  },
  {
    // No general-purpose "5.1 mini" exists — OpenAI only shipped a
    // Codex-specific mini for that generation, wrong fit for decision
    // prompts. gpt-5-mini is the real lighter model, confirmed live below.
    id: "gpt-5-mini",
    provider: "openai",
    label: "GPT-5 mini",
    short: "GPT",
    costWeight: 0.2,
    tier: "lite",
    enabled: true,
    color: "#10a37f",
  },
  {
    id: "claude-haiku-4-5-20251001",
    provider: "anthropic",
    label: "Claude Haiku 4.5",
    short: "Claude",
    costWeight: 0.2,
    tier: "lite",
    enabled: true,
    color: "#d97757",
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "google",
    label: "Gemini 3.1 Flash",
    short: "Gemini",
    costWeight: 0.2,
    tier: "lite",
    enabled: true,
    color: "#4285f4",
  },
  {
    // "deepseek-v4-flash" is itself now a legacy alias DeepSeek routes to
    // deepseek-flash under the hood — pointing apiModelId at the canonical
    // name directly rather than relying on the alias staying accepted.
    id: "deepseek-v4-flash",
    apiModelId: "deepseek-flash",
    provider: "deepseek",
    label: "DeepSeek Flash",
    short: "DeepSeek",
    costWeight: 0.2,
    tier: "lite",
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

/** Every enabled model in the given panel tier — "standard" (frontier, Pro's
 *  default and the only pool custom panels draw from) unless "lite" is asked
 *  for explicitly (Free's default). */
export function defaultPanel(panelTier: "lite" | "standard" = "standard"): ModelId[] {
  return MODELS.filter((m) => m.enabled && m.tier === panelTier).map((m) => m.id);
}

/** The model that synthesizes the verdict — kept separate from the panel on
 *  purpose. Matches the panel's tier: Free's lite panel gets a lite
 *  synthesizer too, since synthesis (reading all N panelist answers as
 *  context) is the single most expensive call in the pipeline. */
export const SYNTHESIZER_MODEL_ID: ModelId = "claude-opus-4-8";
export const SYNTHESIZER_MODEL_ID_LITE: ModelId = "claude-haiku-4-5-20251001";
