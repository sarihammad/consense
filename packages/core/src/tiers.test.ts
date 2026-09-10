import { describe, expect, it } from "vitest";
import {
  monthlyCreditsFor,
  higherTier,
  tierAllowsImages,
  tierAllowsMode,
  tierFromEntitlements,
  TIERS,
} from "./tiers";

describe("tierAllowsMode", () => {
  it("restricts free to consensus mode only", () => {
    expect(tierAllowsMode("free", "consensus")).toBe(true);
    expect(tierAllowsMode("free", "debate")).toBe(false);
    expect(tierAllowsMode("free", "judge")).toBe(false);
    expect(tierAllowsMode("free", "board")).toBe(false);
  });

  it("allows every mode for pro", () => {
    for (const mode of ["consensus", "debate", "judge", "board"] as const) {
      expect(tierAllowsMode("pro", mode)).toBe(true);
    }
  });
});

describe("monthlyCreditsFor", () => {
  it("matches each tier's configured monthly credits", () => {
    expect(monthlyCreditsFor("free")).toBe(TIERS.free.monthlyCredits);
    expect(monthlyCreditsFor("pro")).toBe(TIERS.pro.monthlyCredits);
  });
});

describe("tierFromEntitlements", () => {
  it("returns free for no entitlements", () => {
    expect(tierFromEntitlements([])).toBe("free");
  });
  it("maps the pro entitlement to pro", () => {
    expect(tierFromEntitlements(["pro"])).toBe("pro");
  });
  it("ignores unknown entitlement identifiers", () => {
    expect(tierFromEntitlements(["some_other_product"])).toBe("free");
  });
});

describe("tierAllowsImages", () => {
  it("gates image attachments to Pro", () => {
    expect(tierAllowsImages("free")).toBe(false);
    expect(tierAllowsImages("pro")).toBe(true);
  });
});

describe("higherTier", () => {
  it("picks the higher of two tiers regardless of argument order", () => {
    expect(higherTier("free", "pro")).toBe("pro");
    expect(higherTier("pro", "free")).toBe("pro");
    expect(higherTier("free", "free")).toBe("free");
    expect(higherTier("pro", "pro")).toBe("pro");
  });
});
