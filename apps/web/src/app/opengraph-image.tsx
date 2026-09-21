import { ImageResponse } from "next/og";

export const alt = "Consense: ask 4 AI models at once, get one clear verdict";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#08090d",
          backgroundImage:
            "radial-gradient(900px 500px at 50% -15%, rgba(109,94,252,0.4), transparent 60%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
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
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            C
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: "#e7e9ee" }}>Consense</div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 800, color: "#f8fafc", lineHeight: 1.1, display: "flex" }}>
          Big decisions deserve more than one opinion.
        </div>
        <div style={{ fontSize: 30, color: "#a99ce8", marginTop: 32, display: "flex" }}>
          4 frontier AI models. One clear verdict.
        </div>
      </div>
    ),
    { ...size }
  );
}
