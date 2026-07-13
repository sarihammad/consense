"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Run } from "@consensus/core";

export default function HistoryPage() {
  const [runs, setRuns] = useState<Run[] | null>(null);

  useEffect(() => {
    fetch("/api/runs")
      .then((r) => r.json())
      .then(setRuns)
      .catch(() => setRuns([]));
  }, []);

  return (
    <div className="pt-6">
      <h1 className="mb-5 text-2xl font-semibold tracking-tight">History</h1>

      {runs === null && <p className="text-sm text-slate-500">Loading…</p>}
      {runs?.length === 0 && (
        <div className="card p-6 text-center text-sm text-slate-500">
          No questions yet.{" "}
          <Link href="/" className="text-brand-soft hover:underline">
            Ask your first one →
          </Link>
        </div>
      )}

      <ul className="space-y-2">
        {runs?.map((run) => (
          <li key={run.id}>
            <div className="card flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-200">{run.question}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {run.mode} · {new Date(run.createdAt).toLocaleString()}
                </p>
              </div>
              {run.verdict && (
                <div className="shrink-0 text-right">
                  <div className="text-lg font-semibold tabular-nums">
                    {run.verdict.confidence}%
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-600">
                    confidence
                  </div>
                </div>
              )}
              {run.shareSlug && (
                <Link
                  href={`/v/${run.shareSlug}`}
                  className="shrink-0 text-xs text-brand-soft hover:underline"
                >
                  view →
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
