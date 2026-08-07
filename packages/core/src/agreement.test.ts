import { describe, expect, it } from "vitest";
import { computeAgreement } from "./agreement";
import type { PanelAnswer } from "./types";

/** Build an answer with a given stance (what agreement now clusters on). */
function answer(stance: string, overrides: Partial<PanelAnswer> = {}): PanelAnswer {
  return {
    modelId: "test-model",
    recommendation: stance,
    stance,
    reasoning: "",
    keyPoints: [],
    selfConfidence: 70,
    latencyMs: 100,
    ...overrides,
  };
}

describe("computeAgreement", () => {
  it("returns 100 for a single answer (nothing to disagree with)", async () => {
    expect(await computeAgreement([answer("yes")])).toBe(100);
  });

  it("returns 0 for zero usable answers", async () => {
    expect(await computeAgreement([])).toBe(0);
    expect(await computeAgreement([answer("x", { failed: true })])).toBe(0);
  });

  it("scores a unanimous stance as 100", async () => {
    expect(await computeAgreement([answer("yes"), answer("yes"), answer("yes")])).toBe(100);
  });

  it("scores two opposite stances as 0 even when the recommendation text overlaps", async () => {
    // The whole point of stance-based agreement: both answers talk about Postgres,
    // so their prose is similar, but they recommend opposite things.
    const score = await computeAgreement([
      answer("postgres", {
        recommendation: "Use Postgres over Mongo — transactional integrity matters most here.",
      }),
      answer("mongodb", {
        recommendation: "Don't use Postgres; choose Mongo despite Postgres's stronger transactions.",
      }),
    ]);
    expect(score).toBe(0);
  });

  it("scores a 3-1 split by the size of the dominant bloc", async () => {
    // 3 of 4 share a stance → (3-1)/(4-1) = 67.
    const score = await computeAgreement([
      answer("yes"),
      answer("yes"),
      answer("yes"),
      answer("no"),
    ]);
    expect(score).toBe(67);
  });

  it("ignores failed panelists when computing agreement", async () => {
    const withFailure = await computeAgreement([
      answer("yes"),
      answer("yes"),
      answer("garbage", { failed: true }),
    ]);
    const withoutFailure = await computeAgreement([answer("yes"), answer("yes")]);
    expect(withFailure).toBe(withoutFailure);
  });

  it("always returns an integer in [0, 100]", async () => {
    const score = await computeAgreement([answer("a"), answer("b")]);
    expect(Number.isInteger(score)).toBe(true);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
