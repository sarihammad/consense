"use client";

import { getModel, type ModelId } from "@consense/core";
import type { ConsenseState, PanelState } from "@/lib/useConsense";

const DOT: Record<PanelState, string> = {
  waiting: "bg-slate-400 dark:bg-slate-600",
  thinking: "bg-amber-600 dark:bg-amber-400 animate-pulse",
  done: "bg-emerald-600 dark:bg-emerald-400",
  failed: "bg-rose-500 dark:bg-rose-500",
};

const LABEL: Record<PanelState, string> = {
  waiting: "queued",
  thinking: "reasoning…",
  done: "done",
  failed: "no response",
};

/** The live "convening the panel" view shown while models think. */
export function PanelStatus({ state }: { state: ConsenseState }) {
  const synthesizing = state.status === "synthesizing";
  return (
    <div className="card animate-fade-up p-5 shadow-glow">
      <div className="mb-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
        </span>
        Convening the panel
      </div>

      <ul className="space-y-2">
        {state.order.map((id: ModelId) => {
          const m = getModel(id);
          const st = state.panel[id] ?? "waiting";
          const answer = state.answers[id];
          return (
            <li key={id} className="flex items-center gap-3">
              <span className={`h-2.5 w-2.5 rounded-full ${DOT[st]}`} />
              <span
                className="text-sm font-medium"
                style={{ color: m?.color ?? "var(--muted-fg)" }}
              >
                {m?.label ?? id}
              </span>
              {answer?.role && (
                <span className="chip border-ink-line text-[10px] capitalize text-slate-500 dark:text-slate-500">
                  {answer.role}
                </span>
              )}
              <span className="ml-auto text-xs text-slate-500 dark:text-slate-500">{LABEL[st]}</span>
            </li>
          );
        })}
      </ul>

      <div
        className={`mt-4 flex items-center gap-2 border-t border-ink-line pt-3 text-sm ${
          synthesizing ? "text-brand-text dark:text-brand-soft" : "text-slate-400 dark:text-slate-600"
        }`}
      >
        <span className={`h-2.5 w-2.5 rounded-full ${synthesizing ? "bg-brand animate-pulse" : "bg-slate-300 dark:bg-slate-700"}`} />
        {synthesizing ? "Synthesizing the verdict…" : "Synthesis"}
      </div>
    </div>
  );
}
