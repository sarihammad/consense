import type { Mode, ModelId, PanelAnswer, Verdict } from "./types";
import { requireModel, SYNTHESIZER_MODEL_ID } from "./models";
import { complete, isLive } from "./providers/index";
import { synthesizerPrompt } from "./prompts";
import { clamp, extractJson } from "./util";
import { applyCalibration, type CalibrationCurve } from "./calibration";

/**
 * Turn N independent panel answers into one Verdict. In live mode a strong
 * reasoning model does the merge; in mock mode we build a deterministic
 * verdict from the answers so the whole product is runnable and the
 * calibration logic (VISION.md §4) is demonstrated concretely.
 */
export async function synthesize(
  question: string,
  answers: PanelAnswer[],
  agreementScore: number,
  mode: Mode,
  curve?: CalibrationCurve,
  synthesizerModelId: ModelId = SYNTHESIZER_MODEL_ID
): Promise<Verdict> {
  const usable = answers.filter((a) => !a.failed);
  if (usable.length === 0) {
    return {
      recommendation: "No models were able to respond. Please try again.",
      confidence: 0,
      agreementScore: 0,
      agreements: [],
      disagreements: [],
      risks: ["The entire panel failed to respond."],
      missingInfo: [],
    };
  }

  const synthModel = requireModel(synthesizerModelId);
  if (isLive(synthModel)) {
    try {
      const raw = await complete(synthModel, synthesizerPrompt(question, answers, agreementScore, mode));
      const parsed = extractJson<Partial<Verdict>>(raw);
      if (parsed?.recommendation) {
        return sanitizeVerdict(
          {
            recommendation: parsed.recommendation,
            confidence: applyCalibration(
              clamp(Math.round(parsed.confidence ?? agreementScore), 0, 100),
              curve
            ),
            agreementScore,
            agreements: parsed.agreements ?? [],
            disagreements: parsed.disagreements ?? [],
            risks: parsed.risks ?? [],
            majority: parsed.majority,
            missingInfo: parsed.missingInfo ?? [],
            disagreementSummary: parsed.disagreementSummary,
          },
          usable
        );
      }
      // Parsed successfully but didn't have the one required field — log
      // enough to diagnose a prompt/parsing regression, then fall through.
      console.error("synthesizer: parsed response missing recommendation", {
        mode,
        rawPreview: raw.slice(0, 500),
      });
    } catch (err) {
      console.error("synthesizer: live call failed, falling back to deterministic verdict", {
        mode,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return buildVerdict(question, usable, agreementScore, curve);
}

/**
 * Deterministic guardrails on the synthesizer's output (review §14). The synth
 * model has broad authority; these cheap checks catch it citing models that
 * didn't respond, claiming an "agreement" only one model holds, or crediting a
 * failed panelist — without adding another model to the loop. `usable` is the
 * set of panelists that actually answered.
 */
export function sanitizeVerdict(v: Verdict, usable: PanelAnswer[]): Verdict {
  const validIds = new Set(usable.map((a) => a.modelId));

  const agreements = v.agreements
    .map((a) => ({ ...a, modelIds: a.modelIds.filter((id) => validIds.has(id)) }))
    // an "agreement" needs at least two models actually holding it
    .filter((a) => a.modelIds.length >= 2);

  const disagreements = v.disagreements.filter((d) => validIds.has(d.modelId));

  return {
    ...v,
    confidence: clamp(Math.round(v.confidence), 0, 100),
    agreements,
    disagreements,
    // Only keep a "why they split" summary if a split actually survived.
    disagreementSummary: disagreements.length > 0 ? v.disagreementSummary : undefined,
  };
}

/* ------------------------------------------------------------------ *
 * Deterministic verdict + the calibration model (VISION.md §4).       *
 * ------------------------------------------------------------------ */

type Lean = "yes" | "no" | "conditional";

function leanOf(a: PanelAnswer): Lean {
  const r = a.recommendation.toLowerCase();
  if (/^(yes|go with|proceed|prefer the first)/.test(r) || r.startsWith("go with")) return "yes";
  if (/^(no|hold off|prefer the second|avoid)/.test(r)) return "no";
  if (r.startsWith("it depends") || /only if|depends/.test(r)) return "conditional";
  return "conditional";
}

/** Subjective/speculative questions cannot earn high confidence. */
function isSubjective(question: string): boolean {
  return /\b(should|feel|worth it|better|happy|love|like|meaning|deserve|regret)\b/i.test(question);
}

/**
 * Blend the objective agreement score with discounted self-confidence, then cap
 * subjective questions. This mirrors the guidance we give the live synthesizer,
 * so mock and live confidence move on the same axes.
 */
export function calibrateConfidence(
  agreementScore: number,
  meanSelfConfidence: number,
  question: string
): number {
  const discountedSelf = meanSelfConfidence * 0.85; // models are overconfident
  let base = 0.6 * agreementScore + 0.4 * discountedSelf;
  if (isSubjective(question)) base = Math.min(base, 80);
  return clamp(Math.round(base), 0, 100);
}

function buildVerdict(
  question: string,
  answers: PanelAnswer[],
  agreementScore: number,
  curve?: CalibrationCurve
): Verdict {
  const leans = answers.map(leanOf);
  const counts: Record<Lean, number> = { yes: 0, no: 0, conditional: 0 };
  leans.forEach((l) => counts[l]++);

  const winner = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]![0]) as Lean;
  const meanSelf = answers.reduce((s, a) => s + a.selfConfidence, 0) / answers.length;
  const confidence = applyCalibration(
    calibrateConfidence(agreementScore, meanSelf, question),
    curve
  );

  const recommendation =
    winner === "yes"
      ? "The panel leans toward proceeding; the upside is real and the downside looks bounded."
      : winner === "no"
        ? "The panel leans against it; the risk profile outweighs the stated upside."
        : "The panel says it depends: proceed only after you resolve the one condition that dominates this decision.";

  // Agreements: cluster the majority lean's holders around their shared points.
  const majorityHolders = answers.filter((a) => leanOf(a) === winner);
  const agreements = [
    {
      statement:
        winner === "yes"
          ? "The core upside is concrete and the downside is recoverable."
          : winner === "no"
            ? "The tail risk is larger than it first appears."
            : "One variable dominates the decision and should be resolved first.",
      modelIds: majorityHolders.map((a) => a.modelId),
    },
    {
      statement: "The single biggest unknown is worth resolving before committing.",
      modelIds: answers.map((a) => a.modelId),
    },
  ];

  // Disagreements: anyone off the majority lean.
  const dissenters = answers.filter((a) => leanOf(a) !== winner);
  const disagreements = dissenters.map((a) => ({ modelId: a.modelId, position: a.recommendation }));
  const disagreementSummary =
    dissenters.length > 0
      ? "The split comes down to how much weight to put on the downside versus the stated upside, not a factual disagreement, a difference in risk tolerance."
      : undefined;

  const risks = [
    "Verify the load-bearing assumption before you act.",
    winner === "conditional"
      ? "The recommendation flips if your time horizon or runway changes."
      : "Reasonable advisors weight the tradeoffs differently: pressure-test the downside.",
  ];

  const missingInfo = [
    "The specific numbers behind this decision (cost, timeline, or amount) weren't in the question; they'd narrow this more than anything else.",
    winner === "conditional"
      ? "Which condition you're actually closer to meeting isn't clear from the question."
      : "How reversible this decision is for you specifically; that changes how much the risk here should weigh.",
  ];

  const yesNo = counts.yes + counts.no + counts.conditional;
  const topCount = counts[winner];
  const majority = `${topCount}/${yesNo} lean ${
    winner === "yes" ? "proceed" : winner === "no" ? "against" : "it depends"
  }`;

  return {
    recommendation,
    confidence,
    agreementScore,
    agreements,
    disagreements,
    risks,
    majority,
    missingInfo,
    disagreementSummary,
  };
}
