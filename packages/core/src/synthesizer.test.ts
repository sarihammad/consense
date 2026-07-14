import { describe, expect, it } from "vitest";
import { calibrateConfidence } from "./synthesizer";

describe("calibrateConfidence", () => {
  it("weights agreement more heavily than self-confidence (60/40)", () => {
    // agreement=100, self=0 → 0.6*100 + 0.4*0 = 60
    expect(calibrateConfidence(100, 0, "Should I take this job?")).toBe(60);
    // agreement=0, self=100 → 0.6*0 + 0.4*85(discounted) = 34
    expect(calibrateConfidence(0, 100, "Should I take this job?")).toBe(34);
  });

  it("discounts self-reported confidence by 15% before blending", () => {
    // agreement=0 isolates the self-confidence term: 0.4 * (100*0.85) = 34
    expect(calibrateConfidence(0, 100, "What is the capital of France?")).toBe(34);
  });

  it("caps subjective/speculative questions at 80 regardless of inputs", () => {
    const result = calibrateConfidence(100, 100, "Should I quit my job and follow my dreams?");
    expect(result).toBeLessThanOrEqual(80);
  });

  it("does not cap objective/factual-sounding questions", () => {
    const result = calibrateConfidence(100, 100, "What year did World War II end?");
    expect(result).toBe(94); // 0.6*100 + 0.4*(100*0.85) = 60 + 34 = 94, no subjectivity cap
  });

  it("always returns an integer clamped to 0-100", () => {
    const result = calibrateConfidence(50, 50, "test");
    expect(Number.isInteger(result)).toBe(true);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(100);
  });
});
