import { ImageResponse } from "next/og";
import { getRunBySlug } from "@/lib/repo";

export const runtime = "nodejs";
export const alt = "A Consense verdict";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * A rich social preview for shared verdicts — the point of the sharing growth
 * loop (VISION.md §1) is that "here's what four AIs concluded about X" reads
 * well enough as a card that people actually click through.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const run = await getRunBySlug(slug);

  const recommendation = run?.verdict?.recommendation ?? "A Consense verdict";
  const confidence = run?.verdict?.confidence;
  const question = run?.question ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#f6f6fb",
          backgroundImage:
            "radial-gradient(900px 500px at 50% -15%, rgba(109,94,252,0.16), transparent 55%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "linear-gradient(135deg, #8b7dff, #4c3fd8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            C
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: "#14141f" }}>Consense</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {question && (
            <div style={{ fontSize: 26, color: "#6b6b7c", display: "flex" }}>
              {question.length > 90 ? question.slice(0, 90) + "…" : question}
            </div>
          )}
          <div style={{ fontSize: 44, fontWeight: 600, color: "#0b0b12", lineHeight: 1.25, display: "flex" }}>
            {recommendation.length > 140 ? recommendation.slice(0, 140) + "…" : recommendation}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {typeof confidence === "number" && (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 10,
                padding: "12px 24px",
                borderRadius: 16,
                background: "rgba(109,94,252,0.1)",
                border: "1px solid rgba(109,94,252,0.3)",
              }}
            >
              <span style={{ fontSize: 40, fontWeight: 700, color: "#5a4aef" }}>{confidence}%</span>
              <span style={{ fontSize: 20, color: "#6d5efc" }}>confidence</span>
            </div>
          )}
          <div style={{ fontSize: 20, color: "#9b9baa" }}>Big decisions deserve more than one opinion.</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
