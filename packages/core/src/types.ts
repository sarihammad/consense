/**
 * Core domain types shared across the web API, the web UI, and the mobile app.
 * These are the vocabulary of Consense: a question fans out to a Panel of
 * models, each returns a PanelAnswer, and a synthesizer merges them into a
 * single Verdict.
 */

/** The four ways a panel can deliberate. See VISION.md §3. */
export type Mode = "consensus" | "debate" | "judge" | "board";

export const MODES: Mode[] = ["consensus", "debate", "judge", "board"];

/** Credit cost per mode — mirrors the pricing in VISION.md §7. */
export const MODE_CREDITS: Record<Mode, number> = {
  consensus: 1,
  judge: 2,
  board: 2,
  debate: 3,
};

export type ProviderId = "openai" | "anthropic" | "google" | "deepseek";

/** One image attached to a question, pre-fetched and base64-encoded once by
 *  the caller (see apps/web's /api/ask) so every panelist call reuses the
 *  same bytes rather than each provider adapter re-fetching independently. */
export interface ImageInput {
  mimeType: string;
  base64: string;
}

/** A stable identifier for a model in the registry (see models.ts). */
export type ModelId = string;

/** Roles used by Board mode (VISION.md §3). Decoupled from brand. */
export type Role =
  | "optimist"
  | "skeptic"
  | "analyst"
  | "researcher"
  | "expert";

export interface ModelDescriptor {
  id: ModelId;
  /** The literal model string sent to the provider's API, when it differs
   *  from `id` — e.g. a provider renames/retires a model id but Consense
   *  keeps its own stable internal id so historical runs still resolve a
   *  label/color for it. Defaults to `id` when omitted. */
  apiModelId?: string;
  provider: ProviderId;
  /** Human label shown in the UI, e.g. "Claude Opus 4.8". */
  label: string;
  /** Short label for tight spaces, e.g. "Claude". */
  short: string;
  /** Relative cost weight, used for credit accounting / display only. */
  costWeight: number;
  /** Which subscription tier's default panel this model belongs to: "lite"
   *  for Free, "standard" for the full frontier panel Pro gets. */
  tier: "lite" | "standard";
  /** Whether this model participates by default. */
  enabled: boolean;
  /** A brand accent color (hex) for the UI. */
  color: string;
}

/**
 * The normalized shape every provider adapter returns. Panelists are asked to
 * produce structured output so the synthesizer works on data, not prose.
 */
export interface PanelAnswer {
  modelId: ModelId;
  /** One-to-two sentence bottom line. */
  recommendation: string;
  /**
   * The bottom line distilled to a short, comparable stance — the chosen
   * option for a choice question ("postgres"), or "yes"/"no"/"conditional"
   * for a yes/no one. This is what agreement is computed over, so two models
   * that discuss the same topic but recommend opposite things don't read as
   * agreeing (see agreement.ts).
   */
  stance: string;
  /** The model's full reasoning, shown in the drill-down. */
  reasoning: string;
  /** The 2-5 load-bearing points behind the recommendation. */
  keyPoints: string[];
  /** Model's self-reported confidence 0-100 (before our calibration). */
  selfConfidence: number;
  /** For Board mode: the role this model was asked to play. */
  role?: Role;
  latencyMs: number;
  /** True when this panelist failed and we degraded gracefully. */
  failed?: boolean;
  error?: string;
}

export interface AgreementCluster {
  /** A short summary of the shared position. */
  statement: string;
  /** Which models hold it. */
  modelIds: ModelId[];
}

export interface Disagreement {
  modelId: ModelId;
  position: string;
}

/** The headline output — the entire product (VISION.md §2). */
export interface Verdict {
  recommendation: string;
  /** Final displayed confidence 0-100 (blended, calibrated). */
  confidence: number;
  /** Alignment 0-100, computed from how many models share the same stance. */
  agreementScore: number;
  agreements: AgreementCluster[];
  disagreements: Disagreement[];
  risks: string[];
  /** e.g. "3/4 recommend: Yes" — the always-on majority-vote widget. */
  majority?: string;
  /** 1-3 pieces of information not in the question that would most change the answer. */
  missingInfo: string[];
  /** One sentence on WHY the panel split, not just what — e.g. differing priorities or assumptions. Omitted when there's no real disagreement. */
  disagreementSummary?: string;
}

export type RunStatus = "pending" | "running" | "synthesizing" | "complete" | "error";

export interface Run {
  id: string;
  question: string;
  mode: Mode;
  modelIds: ModelId[];
  status: RunStatus;
  answers: PanelAnswer[];
  verdict?: Verdict;
  createdAt: string;
  isPublic: boolean;
  shareSlug?: string;
  userId?: string;
  /** The run this one followed up on, if any (see prompts.ts's followUpQuestion). */
  parentRunId?: string;
  /** Blob URLs of images attached to the question, if any. Pro-only (see
   *  tierAllowsImages) — images are re-fetched and base64-encoded per call,
   *  so keeping the panel small matters more for cost than for text. */
  imageUrls?: string[];
}

/* ------------------------------------------------------------------ *
 * Streaming protocol: events the /api/ask SSE stream emits so the UI *
 * can render the live panel-convening state.                         *
 * ------------------------------------------------------------------ */

export type AskEvent =
  | { type: "run_started"; runId: string; modelIds: ModelId[] }
  | { type: "model_started"; modelId: ModelId }
  | { type: "model_done"; answer: PanelAnswer }
  | { type: "synthesizing" }
  | { type: "verdict"; verdict: Verdict; shareSlug?: string }
  | { type: "error"; message: string };

export interface AskRequest {
  question: string;
  mode: Mode;
  /** Optional explicit panel; falls back to the default standard panel. */
  modelIds?: ModelId[];
  /** Ask this as a follow-up to a previous run owned by the same user. */
  parentRunId?: string;
  /** Blob URLs of images attached to the question. Pro-only; the server
   *  fetches and base64-encodes these once before fanning out to the panel. */
  imageUrls?: string[];
}
