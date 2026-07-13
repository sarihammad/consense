/**
 * Confidence calibration (VISION.md §4, §8). The synthesizer produces a raw
 * confidence; over time we log real-world OUTCOMES and learn how reliable each
 * confidence band actually is. This module applies that learned correction.
 *
 * The curve is computed in the app layer (which owns the DB) and passed into
 * the pipeline, so core stays storage-agnostic. With little data the correction
 * shrinks toward the raw value (a sample-size-weighted blend), so a cold start
 * behaves exactly like no calibration.
 */

export interface CalibrationBucket {
  /** Inclusive raw-confidence range this bucket covers, 0-100. */
  lo: number;
  hi: number;
  /** Empirical success rate observed for verdicts in this band, 0-1. */
  empiricalRate: number;
  /** Number of resolved outcomes backing this bucket. */
  n: number;
}

export interface CalibrationCurve {
  buckets: CalibrationBucket[];
  /** Total resolved outcomes — surfaced in the UI as a trust signal. */
  sampleSize: number;
}

/** Smoothing constant: how many samples until we trust a bucket ~half-weight. */
const SMOOTHING = 20;

/**
 * Correct a raw confidence using the learned curve. Returns the raw value
 * unchanged when there's no relevant data yet.
 */
export function applyCalibration(confidence: number, curve?: CalibrationCurve): number {
  if (!curve || curve.buckets.length === 0) return confidence;
  const b = curve.buckets.find((x) => confidence >= x.lo && confidence <= x.hi);
  if (!b || b.n === 0) return confidence;
  const weight = b.n / (b.n + SMOOTHING);
  const corrected = confidence * (1 - weight) + b.empiricalRate * 100 * weight;
  return Math.max(0, Math.min(100, Math.round(corrected)));
}
