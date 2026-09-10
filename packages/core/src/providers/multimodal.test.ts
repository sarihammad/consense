import { describe, expect, it } from "vitest";
import { anthropicUserContent, googleParts, openaiUserContent } from "./multimodal";
import type { ImageInput } from "../types";

const IMG: ImageInput = { mimeType: "image/png", base64: "AAAA" };
const IMG2: ImageInput = { mimeType: "image/jpeg", base64: "BBBB" };

describe("openaiUserContent", () => {
  it("returns the plain prompt string when there are no images", () => {
    expect(openaiUserContent("hello")).toBe("hello");
    expect(openaiUserContent("hello", [])).toBe("hello");
  });

  it("builds a text block plus one image_url block per image, as a data URI", () => {
    const content = openaiUserContent("hello", [IMG, IMG2]);
    expect(content).toEqual([
      { type: "text", text: "hello" },
      { type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
      { type: "image_url", image_url: { url: "data:image/jpeg;base64,BBBB" } },
    ]);
  });
});

describe("anthropicUserContent", () => {
  it("returns the plain prompt string when there are no images", () => {
    expect(anthropicUserContent("hello")).toBe("hello");
  });

  it("puts image blocks before the text block, using base64 source objects", () => {
    const content = anthropicUserContent("hello", [IMG]);
    expect(content).toEqual([
      { type: "image", source: { type: "base64", media_type: "image/png", data: "AAAA" } },
      { type: "text", text: "hello" },
    ]);
  });
});

describe("googleParts", () => {
  it("returns just a text part when there are no images", () => {
    expect(googleParts("hello")).toEqual([{ text: "hello" }]);
  });

  it("appends an inline_data part per image, using snake_case field names", () => {
    const parts = googleParts("hello", [IMG]);
    expect(parts).toEqual([
      { text: "hello" },
      { inline_data: { mime_type: "image/png", data: "AAAA" } },
    ]);
  });
});
