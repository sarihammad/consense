import { db, schema } from "@/db/client";
import type { CalibrationCurve } from "@consensus/core";

/**
 * Computes the learned calibration curve (VISION.md §4, §8) from reported
 * outcomes. Buckets resolved verdicts by the confidence we showed, and measures
 * how often they actually worked out. `partial` counts as half credit.
 *
 * This runs cheaply (a single scan) and is passed into the pipeline on each ask
 * so new verdicts are corrected by everything learned so far.
 */

const BUCKETS: [number, number][] = [
  [0, 39],
  [40, 59],
  [60, 74],
  [75, 84],
  [85, 100],
];

export interface ReliabilityBucket {
  lo: number;
  hi: number;
  n: number;
  empiricalRate: number;
}

export async function computeReliability(): Promise<{
  buckets: ReliabilityBucket[];
  sampleSize: number;
}> {
  const rows = await db
    .select({ confidence: schema.outcomes.confidence, result: schema.outcomes.result })
    .from(schema.outcomes);

  const buckets: ReliabilityBucket[] = BUCKETS.map(([lo, hi]) => {
    const inBucket = rows.filter((r) => r.confidence >= lo && r.confidence <= hi);
    const score = inBucket.reduce(
      (s, r) => s + (r.result === "worked" ? 1 : r.result === "partial" ? 0.5 : 0),
      0
    );
    const n = inBucket.length;
    return { lo, hi, n, empiricalRate: n === 0 ? 0 : score / n };
  });

  return { buckets, sampleSize: rows.length };
}

/** The curve consumed by @consensus/core's applyCalibration. */
export async function calibrationCurve(): Promise<CalibrationCurve> {
  const { buckets, sampleSize } = await computeReliability();
  return {
    sampleSize,
    buckets: buckets.map((b) => ({ lo: b.lo, hi: b.hi, empiricalRate: b.empiricalRate, n: b.n })),
  };
}
