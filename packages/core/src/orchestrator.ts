import type { AskEvent, AskRequest, ImageInput, ModelDescriptor, PanelAnswer, Role } from "./types";
import { defaultPanel, requireModel, SYNTHESIZER_MODEL_ID, SYNTHESIZER_MODEL_ID_LITE } from "./models";
import { complete } from "./providers/index";
import { critiquePrompt, panelistPrompt } from "./prompts";
import { computeAgreement } from "./agreement";
import { synthesize } from "./synthesizer";
import { extractJson } from "./util";

/**
 * The orchestrator. Fans a question out to the panel concurrently, streams the
 * live convening state as AskEvents, and finishes with a synthesized Verdict.
 * One slow or failing provider degrades gracefully (Promise.allSettled-style):
 * its answer is marked failed and the verdict is computed from whoever replied.
 */

interface ParsedAnswer {
  recommendation: string;
  stance: string;
  reasoning: string;
  keyPoints: string[];
  selfConfidence: number;
}

function parseAnswer(raw: string): ParsedAnswer {
  const j = extractJson<Partial<ParsedAnswer>>(raw);
  const recommendation = j?.recommendation?.trim() || "No clear recommendation.";
  return {
    recommendation,
    // Fall back to the recommendation if the model omitted a stance; agreement
    // then degrades to comparing recommendations rather than breaking.
    stance: (j?.stance?.trim() || recommendation).slice(0, 120),
    reasoning: j?.reasoning?.trim() || raw.slice(0, 800),
    keyPoints: Array.isArray(j?.keyPoints) ? j!.keyPoints!.slice(0, 5) : [],
    selfConfidence: clampInt(j?.selfConfidence ?? 50),
  };
}

function clampInt(n: number): number {
  return Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
}

/** Run one panelist; never throws — failures come back as failed answers. */
async function runPanelist(
  model: ModelDescriptor,
  question: string,
  mode: AskRequest["mode"],
  role: Role | undefined,
  images: ImageInput[]
): Promise<PanelAnswer> {
  const start = Date.now();
  try {
    const raw = await complete(model, panelistPrompt(question, mode, role), images);
    const p = parseAnswer(raw);
    return { modelId: model.id, ...p, role, latencyMs: Date.now() - start };
  } catch (e) {
    return {
      modelId: model.id,
      recommendation: "",
      stance: "",
      reasoning: "",
      keyPoints: [],
      selfConfidence: 0,
      role,
      latencyMs: Date.now() - start,
      failed: true,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/** Board-mode role assignment — decoupled from brand (VISION.md §1). */
const BOARD_ROLES: Role[] = ["optimist", "skeptic", "analyst", "researcher", "expert"];
function assignRoles(models: ModelDescriptor[]): Map<string, Role> {
  const map = new Map<string, Role>();
  models.forEach((m, i) => map.set(m.id, BOARD_ROLES[i % BOARD_ROLES.length]!));
  return map;
}

/** Yield promise results in completion order so the UI updates as each lands. */
async function* asCompleted<T>(promises: Promise<T>[]): AsyncGenerator<T> {
  const remaining = new Map<number, Promise<{ i: number; value: T }>>();
  promises.forEach((p, i) => remaining.set(i, p.then((value) => ({ i, value }))));
  while (remaining.size > 0) {
    const { i, value } = await Promise.race(remaining.values());
    remaining.delete(i);
    yield value;
  }
}

export interface RunContext {
  runId: string;
  /** Learned confidence-calibration curve, computed by the app from outcomes. */
  calibration?: import("./calibration").CalibrationCurve;
  /** Pre-fetched, base64-encoded images attached to the question (see
   *  AskRequest.imageUrls) — fetched once by the caller so every panelist
   *  reuses the same bytes instead of each provider re-fetching the URL. */
  images?: ImageInput[];
}

/** The full ask pipeline as a stream of events. */
export async function* runAsk(req: AskRequest, ctx: RunContext): AsyncGenerator<AskEvent> {
  const modelIds = req.modelIds?.length ? req.modelIds : defaultPanel();
  const models = modelIds.map(requireModel);

  yield { type: "run_started", runId: ctx.runId, modelIds };

  const roles = req.mode === "board" ? assignRoles(models) : new Map<string, Role>();
  for (const m of models) yield { type: "model_started", modelId: m.id };

  const images = ctx.images ?? [];
  const tasks = models.map((m) => runPanelist(m, req.question, req.mode, roles.get(m.id), images));
  let answers: PanelAnswer[] = [];
  for await (const ans of asCompleted(tasks)) {
    answers.push(ans);
    yield { type: "model_done", answer: ans };
  }

  // Debate: a second round where each panelist critiques the others, then we
  // re-emit their revised answers.
  if (req.mode === "debate") {
    const usable = answers.filter((a) => !a.failed);
    const revisedTasks = usable.map(async (own) => {
      const model = requireModel(own.modelId);
      const others = usable.filter((o) => o.modelId !== own.modelId);
      const start = Date.now();
      try {
        const raw = await complete(model, critiquePrompt(req.question, own, others));
        const p = parseAnswer(raw);
        return { modelId: model.id, ...p, latencyMs: Date.now() - start } as PanelAnswer;
      } catch {
        return own; // keep round-1 answer on failure
      }
    });
    const revised = await Promise.all(revisedTasks);
    const byId = new Map(revised.map((r) => [r.modelId, r]));
    answers = answers.map((a) => byId.get(a.modelId) ?? a);
    for (const a of revised) yield { type: "model_done", answer: a };
  }

  yield { type: "synthesizing" };

  const agreementScore = await computeAgreement(answers);
  // A lite panel gets a lite synthesizer too — synthesis (reading every
  // panelist's answer as context) is the single most expensive call here.
  const synthesizerModelId = models.every((m) => m.tier === "lite")
    ? SYNTHESIZER_MODEL_ID_LITE
    : SYNTHESIZER_MODEL_ID;
  const verdict = await synthesize(
    req.question,
    answers,
    agreementScore,
    req.mode,
    ctx.calibration,
    synthesizerModelId
  );

  yield { type: "verdict", verdict };
}

/** Convenience: run the whole pipeline and collect the terminal state. */
export async function runAskCollect(
  req: AskRequest,
  ctx: RunContext
): Promise<{ answers: PanelAnswer[]; verdict: import("./types").Verdict | undefined }> {
  const answers = new Map<string, PanelAnswer>();
  let verdict: import("./types").Verdict | undefined;
  for await (const ev of runAsk(req, ctx)) {
    if (ev.type === "model_done") answers.set(ev.answer.modelId, ev.answer);
    if (ev.type === "verdict") verdict = ev.verdict;
  }
  return { answers: [...answers.values()], verdict };
}
