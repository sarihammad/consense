import type { ModelDescriptor } from "../types";

/**
 * Mock provider. Produces varied, plausible, *structured* panel answers so the
 * entire pipeline — fan-out, agreement scoring, synthesis, UI — is runnable
 * end-to-end with zero API keys. Answers deliberately differ per model (and
 * sometimes disagree) so the agreement/disagreement machinery has real signal.
 *
 * Swapping in real keys (see providers/index.ts) requires no pipeline changes.
 */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Detect the rough polarity/shape of the question for plausible answers. */
function classify(q: string): "yesno" | "choice" | "open" {
  const lc = q.toLowerCase();
  if (/\bor\b/.test(lc) && lc.includes("?")) return "choice";
  if (/^(should|is|are|can|will|would|do|does|did|am|was)\b/.test(lc.trim())) return "yesno";
  return "open";
}

interface MockShape {
  lean: "yes" | "no" | "conditional";
  confidence: number;
}

const LEANS: MockShape["lean"][] = ["yes", "yes", "conditional", "no"];

function shapeFor(model: ModelDescriptor, q: string): MockShape {
  const seed = hash(model.id + "::" + q);
  const lean = LEANS[seed % LEANS.length]!;
  const confidence = 62 + (seed % 33); // 62-94
  return { lean, confidence };
}

const REASONING_FRAGMENTS: Record<MockShape["lean"], string[]> = {
  yes: [
    "The upside here is concrete and the downside is bounded, which is the profile you want.",
    "On balance the fundamentals point in a favorable direction over a reasonable horizon.",
    "The costs of acting are recoverable; the costs of not acting compound.",
  ],
  no: [
    "The tail risk is larger than it first appears and it is not easily reversible.",
    "The base rates for this kind of decision are unforgiving without a clear edge.",
    "The stated benefits are real but they are priced in; the marginal case is weak.",
  ],
  conditional: [
    "This is a good move only if a specific precondition holds — verify it before committing.",
    "The answer hinges on one variable that dominates the rest; resolve that first.",
    "It depends materially on your runway/time horizon; the decision flips past a threshold.",
  ],
};

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length]!;
}

export function mockAnswer(model: ModelDescriptor, question: string) {
  const shape = shapeFor(model, question);
  const kind = classify(question);
  const seed = hash(model.id + question);

  const verb =
    shape.lean === "yes"
      ? kind === "choice"
        ? "Go with the first option"
        : "Yes — proceed"
      : shape.lean === "no"
        ? kind === "choice"
          ? "Prefer the second option"
          : "No — hold off"
        : "It depends — proceed only if the key condition holds";

  const recommendation = `${verb}. ${pick(REASONING_FRAGMENTS[shape.lean], seed)}`;

  // Short comparable stance, consistent with the lean so mock agreement clusters
  // the way real stance-based agreement would.
  const stance =
    kind === "choice"
      ? shape.lean === "yes"
        ? "first option"
        : shape.lean === "no"
          ? "second option"
          : "conditional"
      : shape.lean;

  const keyPoints = [
    pick(REASONING_FRAGMENTS[shape.lean], seed),
    pick(REASONING_FRAGMENTS.conditional, seed >> 3),
    "The single biggest unknown is worth resolving before you commit.",
  ];

  const reasoning = `Considering the question from ${model.short}'s perspective: ${pick(
    REASONING_FRAGMENTS[shape.lean],
    seed
  )} ${pick(
    REASONING_FRAGMENTS[shape.lean],
    seed >> 5
  )} That said, reasonable people could weigh the tradeoffs differently, and the recommendation is sensitive to your specific constraints. (This is a mock response — set provider API keys to get real model reasoning.)`;

  return {
    recommendation,
    stance,
    reasoning,
    keyPoints,
    selfConfidence: shape.confidence,
  };
}

/**
 * Deterministic bag-of-words embedding used when no real embedding key is set.
 * Similar texts map to similar vectors, so the agreement cosine is meaningful
 * even fully offline.
 */
export function mockEmbed(text: string, dims = 256): number[] {
  const vec = new Array(dims).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  for (const t of tokens) {
    vec[hash(t) % dims] += 1;
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}
