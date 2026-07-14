import { describe, expect, it } from "vitest";
import { applyCalibration, type CalibrationCurve } from "./calibration";

describe("applyCalibration", () => {
  it("returns the raw confidence when there's no curve", () => {
    expect(applyCalibration(80)).toBe(80);
  });

  it("returns the raw confidence when the curve has no buckets", () => {
    const curve: CalibrationCurve = { buckets: [], sampleSize: 0 };
    expect(applyCalibration(80, curve)).toBe(80);
  });

  it("barely moves the raw confidence with only a few samples (cold start)", () => {
    const curve: CalibrationCurve = {
      sampleSize: 2,
      buckets: [{ lo: 75, hi: 84, empiricalRate: 0.2, n: 2 }],
    };
    // weight = n/(n+20) = 2/22 ≈ 0.09 — small nudge toward the empirical rate,
    // not a wholesale replacement of the raw value.
    const result = applyCalibration(80, curve);
    expect(result).toBeLessThan(80);
    expect(result).toBeGreaterThan(60);
  });

  it("trusts the empirical rate heavily with a large sample", () => {
    const curve: CalibrationCurve = {
      sampleSize: 500,
      buckets: [{ lo: 75, hi: 84, empiricalRate: 0.4, n: 500 }],
    };
    // weight = 500/520 ≈ 0.96 — result should land close to 40, not 80.
    const result = applyCalibration(80, curve);
    expect(result).toBeLessThan(50);
    expect(result).toBeGreaterThan(35);
  });

  it("is a no-op when the empirical rate matches the raw confidence", () => {
    const curve: CalibrationCurve = {
      sampleSize: 500,
      buckets: [{ lo: 75, hi: 84, empiricalRate: 0.8, n: 500 }],
    };
    expect(applyCalibration(80, curve)).toBe(80);
  });

  it("leaves confidence outside any bucket's range untouched", () => {
    const curve: CalibrationCurve = {
      sampleSize: 10,
      buckets: [{ lo: 0, hi: 39, empiricalRate: 0.1, n: 10 }],
    };
    expect(applyCalibration(90, curve)).toBe(90);
  });

  it("always returns a value clamped to 0-100", () => {
    const curve: CalibrationCurve = {
      sampleSize: 1000,
      buckets: [{ lo: 0, hi: 39, empiricalRate: 1, n: 1000 }],
    };
    const result = applyCalibration(10, curve);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(100);
  });
});
