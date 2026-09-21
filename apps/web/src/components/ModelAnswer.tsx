"use client";

import { useState } from "react";
import { getModel, type PanelAnswer } from "@consense/core";
import { track } from "@/lib/track";

/** Collapsible drill-down into a single model's full, unedited answer. */
export function ModelAnswer({ answer }: { answer: PanelAnswer }) {
  const [open, setOpen] = useState(false);
  const m = getModel(answer.modelId);

  return (
    <div className="rounded-xl border border-ink-line bg-black/[0.02] dark:bg-black/20">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => {
            if (!o) track("model_answer_expanded", { modelId: answer.modelId });
            return !o;
          });
        }}
        aria-expanded={open}
        aria-label={`${open ? "Collapse" : "Expand"} ${m?.label ?? answer.modelId}'s full answer`}
        className="flex w-full items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: m?.color ?? "var(--muted-fg)" }} />
        <span className="text-sm font-medium" style={{ color: m?.color ?? "var(--muted-fg)" }}>
          {m?.label ?? answer.modelId}
        </span>
        {answer.role && (
          <span className="chip border-ink-line text-[10px] capitalize text-slate-500 dark:text-slate-500">
            {answer.role}
          </span>
        )}
        {answer.failed ? (
          <span className="ml-auto text-xs text-rose-600 dark:text-rose-400">no response</span>
        ) : (
          <span className="ml-auto text-xs text-slate-500 dark:text-slate-500">
            {answer.selfConfidence}% · {(answer.latencyMs / 1000).toFixed(1)}s
          </span>
        )}
        <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
          {open ? "–" : "+"}
        </span>
      </button>

      {open && !answer.failed && (
        <div className="border-t border-ink-line px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
          <p className="mb-2 font-medium text-slate-800 dark:text-slate-200">{answer.recommendation}</p>
          {answer.keyPoints.length > 0 && (
            <ul className="mb-3 space-y-1">
              {answer.keyPoints.map((p, i) => (
                <li key={i} className="flex gap-2 text-slate-600 dark:text-slate-400">
                  <span className="text-slate-400 dark:text-slate-600">•</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="whitespace-pre-wrap leading-relaxed text-slate-600 dark:text-slate-400">{answer.reasoning}</p>
        </div>
      )}
      {open && answer.failed && (
        <div className="border-t border-ink-line px-4 py-3 text-sm text-rose-600/80 dark:text-rose-400/80">
          This model didn&apos;t respond in time. The verdict was computed from the rest of the panel.
        </div>
      )}
    </div>
  );
}
