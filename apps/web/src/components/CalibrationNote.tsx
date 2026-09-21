"use client";

import { useEffect, useState } from "react";

interface Bucket {
  lo: number;
  hi: number;
  n: number;
  empiricalRate: number;
}
interface Reliability {
  buckets: Bucket[];
  sampleSize: number;
}

/**
 * The trust signal (VISION.md §4). Once outcomes exist, shows how reliable each
 * confidence band has actually been — the thing a clone can't reproduce on day
 * one. Renders nothing until there's data to be honest about.
 */
export function CalibrationNote() {
  const [data, setData] = useState<Reliability | null>(null);

  useEffect(() => {
    fetch("/api/calibration")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  // Below this, a couple of scattered reports would show as one or two bars
  // both reading "100%" — technically accurate, but reads as noise rather
  // than a trend. Worth being honest about calibration only once there's
  // enough of it to actually show one.
  const MIN_SAMPLE_SIZE = 10;
  const MIN_BUCKET_N = 3;
  if (!data || data.sampleSize < MIN_SAMPLE_SIZE) return null;
  const active = data.buckets.filter((b) => b.n >= MIN_BUCKET_N);
  if (active.length === 0) return null;

  return (
    <div id="why-trust-the-number" className="card scroll-mt-6 p-5">
      <div className="mb-1 flex items-center gap-2">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">How past verdicts turned out</h3>
        <span className="chip ml-auto border-ink-line text-slate-500 dark:text-slate-500">
          {data.sampleSize} outcome{data.sampleSize === 1 ? "" : "s"} logged
        </span>
      </div>
      <p className="mb-4 text-xs text-slate-500 dark:text-slate-500">
        Confidence bands with enough reported outcomes to mean something, and how often
        those verdicts actually worked out. New confidence scores get tuned toward this —
        though "worked out" is the user's own judgment, not proof the call was objectively
        right.
      </p>
      <div className="space-y-2">
        {active.map((b) => (
          <div key={`${b.lo}-${b.hi}`} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-500">
              {b.lo}–{b.hi}%
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/[0.06] dark:bg-black/40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-deep to-brand-soft"
                style={{ width: `${Math.round(b.empiricalRate * 100)}%` }}
              />
            </div>
            <span className="w-16 shrink-0 text-right text-xs tabular-nums text-slate-600 dark:text-slate-400">
              {Math.round(b.empiricalRate * 100)}% positive
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
