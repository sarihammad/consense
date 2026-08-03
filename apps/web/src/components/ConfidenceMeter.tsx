"use client";

import { useState } from "react";

function descriptor(v: number): string {
  if (v >= 85) return "High confidence";
  if (v >= 70) return "Solid";
  if (v >= 50) return "Moderate";
  if (v >= 35) return "Tentative";
  return "Low — treat as a coin-flip";
}

/** The confidence bar. Color shifts from amber (uncertain) to emerald (sure). */
export function ConfidenceMeter({ value }: { value: number }) {
  const [explain, setExplain] = useState(false);
  const hue = Math.round((value / 100) * 140); // 0=red-ish → 140=green
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
          Confidence
          <button
            type="button"
            onClick={() => setExplain((e) => !e)}
            aria-expanded={explain}
            aria-label="What does confidence mean?"
            className="rounded-full text-slate-600 normal-case tracking-normal hover:text-slate-400"
          >
            ⓘ
          </button>
        </span>
        <span className="text-3xl font-semibold tabular-nums">{value}%</span>
      </div>
      {explain && (
        <p className="mb-2 text-[11px] leading-relaxed text-slate-500">
          Blended from how much the panel agreed, how consistent and well-supported each
          answer's reasoning was, and how verifiable the question itself is — discounted
          for models' well-known overconfidence, then checked against{" "}
          <a href="#why-trust-the-number" className="text-brand-soft hover:underline">
            how past verdicts at this confidence level actually turned out
          </a>
          .
        </p>
      )}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-black/40">
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-out"
          style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, hsl(${hue} 75% 42%), hsl(${hue} 85% 58%))`,
            boxShadow: `0 0 12px hsl(${hue} 85% 55% / 0.5)`,
          }}
        />
      </div>
      <div className="mt-1.5 text-[11px] text-slate-500">{descriptor(value)}</div>
    </div>
  );
}
