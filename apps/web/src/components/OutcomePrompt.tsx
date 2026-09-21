"use client";

import { useEffect, useState } from "react";

type Result = "worked" | "partial" | "didnt";

const OPTIONS: { id: Result; label: string; emoji: string }[] = [
  { id: "worked", label: "Worked out", emoji: "✓" },
  { id: "partial", label: "Mixed", emoji: "≈" },
  { id: "didnt", label: "Didn't", emoji: "✕" },
];

/**
 * "How did it turn out?" — the outcome capture that feeds calibration. Shown on
 * a verdict the current session owns. Records once; reflects the saved answer.
 */
export function OutcomePrompt({ runId }: { runId: string }) {
  const [saved, setSaved] = useState<Result | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/runs/${runId}/outcome`)
      .then((r) => r.json())
      .then((d) => setSaved(d.result ?? null))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [runId]);

  const record = async (result: Result) => {
    setSaved(result);
    await fetch(`/api/runs/${runId}/outcome`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ result }),
    }).catch(() => {});
  };

  if (!loaded) return null;

  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      <span className="text-sm text-slate-600 dark:text-slate-400">
        {saved ? "Thanks! This improves our calibration." : "How did this turn out?"}
      </span>
      <div className="ml-auto flex gap-2">
        {OPTIONS.map((o) => {
          const active = saved === o.id;
          return (
            <button
              key={o.id}
              onClick={() => record(o.id)}
              className={`chip transition-colors ${
                active
                  ? "border-brand/50 bg-brand/15 text-brand-text dark:text-brand-soft"
                  : "border-ink-line text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <span aria-hidden>{o.emoji}</span> {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
