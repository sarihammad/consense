"use client";

import { useState } from "react";
import { getModel, type Mode, type PanelAnswer, type Verdict } from "@consense/core";
import { track } from "@/lib/track";
import { downloadMarkdown, verdictToMarkdown } from "@/lib/exportVerdict";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { MODE_META } from "@/lib/modeMeta";
import { ModelAnswer } from "./ModelAnswer";
import { OutcomePrompt } from "./OutcomePrompt";
import { CalibrationNote } from "./CalibrationNote";

/**
 * One contextual, factual headline for the moment that's actually notable
 * about this verdict — never a fabricated number, only what the data already
 * shows. Returns null rather than forcing a banal line onto an average case.
 */
function moment(verdict: Verdict): string | null {
  if (verdict.disagreements.length === 0 && verdict.agreementScore >= 90) {
    return "● The full panel agrees: confidence here reflects consistency, not just a vote.";
  }
  if (!verdict.disagreementSummary && verdict.missingInfo.length > 0 && verdict.confidence < 70) {
    return "◐ This recommendation is sensitive to information not in your question; see below.";
  }
  return null;
}

function ModelDots({ ids }: { ids: string[] }) {
  return (
    <span className="ml-2 inline-flex gap-1 align-middle">
      {ids.map((id) => (
        <span
          key={id}
          className="h-2 w-2 rounded-full ring-2 ring-ink-soft"
          style={{ background: getModel(id)?.color ?? "#94a3b8" }}
          title={getModel(id)?.label ?? id}
        />
      ))}
    </span>
  );
}

export function VerdictCard({
  verdict,
  answers,
  order,
  runId,
  owned = false,
  onRerun,
  onFollowUp,
  question,
  mode,
  canExport = false,
}: {
  verdict: Verdict;
  answers: PanelAnswer[];
  order: string[];
  runId?: string;
  owned?: boolean;
  onRerun?: (mode: Mode) => void;
  onFollowUp?: (question: string) => void;
  question?: string;
  mode?: Mode;
  canExport?: boolean;
}) {
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [followUp, setFollowUp] = useState("");
  const ordered = order
    .map((id) => answers.find((a) => a.modelId === id))
    .filter((a): a is PanelAnswer => Boolean(a));

  const share = async () => {
    if (!runId) return;
    track("verdict_shared");
    setSharing(true);
    try {
      const res = await fetch(`/api/runs/${runId}/share`, { method: "POST" });
      const data = await res.json();
      const url = `${window.location.origin}${data.url}`;
      setShareUrl(url);
      await navigator.clipboard?.writeText(url).catch(() => {});
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="space-y-4 stagger">
      {/* Headline verdict */}
      <div className="card relative overflow-hidden p-6 sm:p-7">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent"
          aria-hidden
        />
        <div className="mb-4 flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-text dark:text-brand-soft">
            Recommendation
          </span>
          {verdict.majority && (
            <span className="chip ml-auto border-ink-line text-slate-600 dark:text-slate-400">{verdict.majority}</span>
          )}
        </div>
        <p className="font-serif text-2xl leading-snug text-slate-950 dark:text-slate-50 sm:text-[1.7rem]">
          {verdict.recommendation}
        </p>

        <div className="mt-7 grid gap-6 sm:grid-cols-[1.6fr_1fr]">
          <ConfidenceMeter value={verdict.confidence} />
          <div className="sm:border-l sm:border-ink-line sm:pl-6">
            <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
              Models aligned
            </div>
            <div className="text-3xl font-semibold tabular-nums">{verdict.agreementScore}%</div>
            <p className="mt-1 text-[11px] leading-tight text-slate-400 dark:text-slate-600">
              how many landed on the same recommendation
            </p>
          </div>
        </div>

        {moment(verdict) && (
          <p className="mt-5 border-t border-ink-line pt-4 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
            {moment(verdict)}
          </p>
        )}
      </div>

      {/* Outcome capture (only on runs this session owns) */}
      {owned && runId && <OutcomePrompt runId={runId} />}

      {/* What would change this answer — the differentiator, surfaced right after the verdict itself */}
      {verdict.missingInfo.length > 0 && (
        <div className="card border-sky-500/20 bg-sky-500/[0.03] p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-sky-600 dark:text-sky-400">
            <span>◐</span> What would change this answer
          </h3>
          <ul className="space-y-2">
            {verdict.missingInfo.map((m, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-600">•</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disagreements — surfaced before agreement; the split is the interesting part */}
      {verdict.disagreements.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">
            <span>⚠</span> Where they split
          </h3>
          {verdict.disagreementSummary && (
            <p className="mb-3 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
              {verdict.disagreementSummary}
            </p>
          )}
          <ul className="space-y-2.5">
            {verdict.disagreements.map((d, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{ background: getModel(d.modelId)?.color ?? "#94a3b8" }}
                />
                <span className="text-slate-700 dark:text-slate-300">
                  <span className="font-medium" style={{ color: getModel(d.modelId)?.color }}>
                    {getModel(d.modelId)?.short ?? d.modelId}:
                  </span>{" "}
                  {d.position}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agreements */}
      {verdict.agreements.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <span>✓</span> Where they agreed
          </h3>
          <ul className="space-y-2.5">
            {verdict.agreements.map((a, i) => (
              <li key={i} className="text-sm text-slate-700 dark:text-slate-300">
                {a.statement}
                <ModelDots ids={a.modelIds} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Risks */}
      {verdict.risks.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-rose-600 dark:text-rose-400">
            <span>⚑</span> Risks to watch
          </h3>
          <ul className="space-y-2">
            {verdict.risks.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-600">•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Read every model */}
      <div className="card p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">Read every model</h3>
        <div className="space-y-2">
          {ordered.map((a) => (
            <ModelAnswer key={a.modelId} answer={a} />
          ))}
        </div>
      </div>

      {/* Follow-up (only on runs this session owns — needs a real run to thread from) */}
      {owned && runId && onFollowUp && (
        <div className="card p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">Ask a follow-up</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = followUp.trim();
              if (!trimmed) return;
              onFollowUp(trimmed);
              setFollowUp("");
            }}
            className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
          >
            <input
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              placeholder="e.g. What if the budget is half that?"
              className="min-w-0 flex-1 rounded-lg border border-ink-line bg-ink-raised/40 px-3 py-2 text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-slate-400 dark:focus:border-slate-600"
            />
            <button type="submit" className="btn-ghost shrink-0" disabled={!followUp.trim()}>
              Ask →
            </button>
          </form>
          <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-600">
            The panel sees this verdict as context, so you can push back or narrow the question
            without repeating yourself.
          </p>
        </div>
      )}

      {/* Trust signal */}
      <CalibrationNote />

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        {runId && (
          <button className="btn-ghost" onClick={share} disabled={sharing}>
            {shareUrl ? "Link copied ✓" : sharing ? "Sharing…" : "Share verdict"}
          </button>
        )}
        {onRerun && mode !== "debate" && (
          <button
            className="btn-ghost"
            onClick={() => onRerun("debate")}
            title={`Re-runs this question in Debate mode: ${MODE_META.debate.blurb.toLowerCase()}. Costs a credit like any other ask.`}
          >
            Re-run in Debate mode →
          </button>
        )}
        {canExport && question && mode && (
          <button
            className="btn-ghost"
            onClick={() =>
              downloadMarkdown(
                "consense-verdict.md",
                verdictToMarkdown(question, mode, verdict, answers)
              )
            }
          >
            Export
          </button>
        )}
      </div>
      {shareUrl && (
        <p className="break-all text-xs text-slate-500 dark:text-slate-500">
          Public link: <span className="text-brand-text dark:text-brand-soft">{shareUrl}</span>
        </p>
      )}
    </div>
  );
}
