/**
 * Pipeline provenance. A confidence score or outcome is only comparable to
 * another if the same system produced both — a "76% from August" and a "76%
 * from December" can be different pipelines entirely. Every run records these
 * so calibration/evaluation can segment (or exclude) across changes to the
 * orchestration, the prompts, or the synthesizer model. Bump the relevant
 * constant whenever you change that part of the system.
 */

/** Orchestration shape: fan-out, degradation, agreement method, event protocol. */
export const PIPELINE_VERSION = "2.0.0"; // 2.0: stance-based agreement

/** Panelist + synthesizer prompt contracts (prompts.ts). */
export const PROMPT_VERSION = "2.0.0"; // 2.0: stance field + specialist/evidence roles

/** How the agreement score is derived. */
export const AGREEMENT_VERSION = "2.0.0"; // 2.0: stance clustering (was embedding cosine)

/** A compact provenance stamp stored per run. */
export interface RunProvenance {
  pipelineVersion: string;
  promptVersion: string;
  agreementVersion: string;
  synthesizerModel: string;
}
