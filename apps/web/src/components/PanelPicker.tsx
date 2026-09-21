"use client";

import { useState } from "react";
import Link from "next/link";
import { MODELS, defaultPanel, tierAllowsCustomPanel, type ModelId, type Tier } from "@consense/core";

/**
 * Choose which models sit on the panel — a Pro feature. Free users see the
 * option (as an upsell) but can't change it; the server enforces the same
 * gate, so this is UI convenience, not the security boundary (see /api/ask).
 */
export function PanelPicker({
  value,
  onChange,
  tier,
  disabled,
}: {
  value: ModelId[];
  onChange: (ids: ModelId[]) => void;
  tier: Tier;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const allowed = tierAllowsCustomPanel(tier);
  const standardModels = MODELS.filter((m) => m.tier === "standard");
  const isDefault = value.length === 0 || value.length === defaultPanel("standard").length;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="block text-xs text-slate-500 dark:text-slate-500 transition-colors hover:text-slate-700 dark:hover:text-slate-300 disabled:opacity-50"
      >
        {allowed
          ? isDefault
            ? "Customize the panel →"
            : `Custom panel · ${value.length} models →`
          : "Custom panel · a Pro feature →"}
      </button>
    );
  }

  if (!allowed) {
    return (
      <div className="rounded-xl border border-ink-line bg-ink-raised/40 p-3 text-[12px] text-slate-600 dark:text-slate-400">
        Choosing exactly which models deliberate is a{" "}
        <Link href="/pricing" className="text-brand-text dark:text-brand-soft hover:underline">
          Pro feature
        </Link>
        . Free uses a fast 4-model panel; Pro unlocks the full frontier lineup and lets you
        pick exactly who's on it.
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="ml-2 text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          close
        </button>
      </div>
    );
  }

  const selected = value.length ? value : defaultPanel("standard");
  const toggle = (id: ModelId) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    if (next.length >= 2) onChange(next); // a panel needs at least two voices
  };

  return (
    <div className="rounded-xl border border-ink-line bg-ink-raised/40 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
          Panel · pick at least 2
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-[11px] text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          done
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {standardModels.map((m) => {
          const on = selected.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              disabled={disabled}
              onClick={() => toggle(m.id)}
              className={`chip transition-colors disabled:opacity-50 ${
                on
                  ? "border-brand/50 bg-brand/15 text-slate-900 dark:text-slate-100"
                  : "border-ink-line text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
              {m.short}
            </button>
          );
        })}
      </div>
    </div>
  );
}
