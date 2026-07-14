import { describe, expect, it } from "vitest";
import { computeAgreement } from "./agreement";
import type { PanelAnswer } from "./types";

function answer(recommendation: string, overrides: Partial<PanelAnswer> = {}): PanelAnswer {
  return {
    modelId: "test-model",
    recommendation,
    reasoning: "",
    keyPoints: [],
    selfConfidence: 70,
    latencyMs: 100,
    ...overrides,
  };
}

describe("computeAgreement", () => {
  it("returns 100 for a single answer (nothing to disagree with)", async () => {
    expect(await computeAgreement([answer("Yes, proceed.")])).toBe(100);
  });

  it("returns 0 for zero usable answers", async () => {
    expect(await computeAgreement([])).toBe(0);
    expect(await computeAgreement([answer("x", { failed: true })])).toBe(0);
  });

  it("scores identical recommendations as high agreement", async () => {
    const answers = [
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
    ];
    const score = await computeAgreement(answers);
    expect(score).toBeGreaterThan(80);
  });

  it("scores completely different vocabularies as lower agreement than identical ones", async () => {
    const identical = await computeAgreement([
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
    ]);
    const divergent = await computeAgreement([
      answer("Yes, proceed with the purchase, the fundamentals are strong."),
      answer("No, hold off, the risk is unacceptable and unrecoverable."),
    ]);
    expect(divergent).toBeLessThan(identical);
  });

  it("ignores failed panelists when computing agreement", async () => {
    const withFailure = await computeAgreement([
      answer("Yes, proceed."),
      answer("Yes, proceed."),
      answer("this should be ignored entirely", { failed: true }),
    ]);
    const withoutFailure = await computeAgreement([answer("Yes, proceed."), answer("Yes, proceed.")]);
    expect(withFailure).toBe(withoutFailure);
  });

  it("always returns an integer in [0, 100]", async () => {
    const score = await computeAgreement([answer("a"), answer("completely unrelated text b")]);
    expect(Number.isInteger(score)).toBe(true);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
