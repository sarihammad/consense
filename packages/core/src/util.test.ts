import { describe, expect, it } from "vitest";
import { clamp, extractJson, id, slug } from "./util";

describe("clamp", () => {
  it("passes values inside the range through unchanged", () => {
    expect(clamp(50, 0, 100)).toBe(50);
  });
  it("clamps below the range", () => {
    expect(clamp(-5, 0, 100)).toBe(0);
  });
  it("clamps above the range", () => {
    expect(clamp(150, 0, 100)).toBe(100);
  });
});

describe("extractJson", () => {
  it("parses a bare JSON object", () => {
    expect(extractJson<{ a: number }>('{"a": 1}')).toEqual({ a: 1 });
  });

  it("strips markdown code fences", () => {
    expect(extractJson('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });

  it("extracts JSON embedded in surrounding prose", () => {
    expect(extractJson('Sure, here you go: {"a": 1} — hope that helps!')).toEqual({ a: 1 });
  });

  it("handles braces inside string values without breaking depth tracking", () => {
    expect(extractJson('{"a": "text with { and } inside"}')).toEqual({
      a: "text with { and } inside",
    });
  });

  it("handles escaped quotes inside strings", () => {
    expect(extractJson('{"a": "she said \\"hi\\""}')).toEqual({ a: 'she said "hi"' });
  });

  it("returns null for text with no JSON object", () => {
    expect(extractJson("no json here")).toBeNull();
  });

  it("returns null for malformed JSON", () => {
    expect(extractJson('{"a": }')).toBeNull();
  });
});

describe("id / slug", () => {
  it("generates unique, prefixed ids", () => {
    const a = id("run");
    const b = id("run");
    expect(a).not.toBe(b);
    expect(a.startsWith("run_")).toBe(true);
  });

  it("generates non-empty slugs", () => {
    expect(slug().length).toBeGreaterThan(0);
    expect(slug()).not.toBe(slug());
  });
});
