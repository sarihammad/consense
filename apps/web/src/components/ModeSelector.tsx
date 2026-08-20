"use client";

import { tierAllowsMode, type Mode, type Tier } from "@consense/core";

export const MODE_META: Record<Mode, { label: string; blurb: string }> = {
  consensus: { label: "Consensus", blurb: "Merge every model into one verdict" },
  debate: { label: "Debate", blurb: "Models critique each other, then synthesize" },
  judge: { label: "Judge", blurb: "Score each answer, crown the best" },
  board: { label: "Advisory Board", blurb: "Assigned expert roles, each weighs in" },
};

const ORDER: Mode[] = ["consensus", "debate", "judge", "board"];

/**
 * A compact mode dropdown — Consensus is the default, the other three sit one
 * click away instead of taking up hero real estate with four cards. Locked
 * modes stay selectable here (a light hint via 🔒); the real gate is server-
 * side in /api/ask, which is what actually turns a locked pick into an
 * upgrade prompt.
 */
export function ModeSelector({
  value,
  onChange,
  disabled,
  tier = "free",
}: {
  value: Mode;
  onChange: (m: Mode) => void;
  disabled?: boolean;
  tier?: Tier;
}) {
  return (
    <div className="relative inline-block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Mode)}
        disabled={disabled}
        aria-label="Analysis mode"
        title={MODE_META[value].blurb}
        className="appearance-none rounded-lg border border-ink-line bg-ink-raised/40 py-2 pl-3 pr-7 text-sm font-medium text-slate-200 outline-none transition-colors hover:border-slate-600 disabled:opacity-50"
      >
        {ORDER.map((m) => (
          <option key={m} value={m} className="bg-ink-soft text-slate-200">
            {MODE_META[m].label}
            {!tierAllowsMode(tier, m) ? " 🔒" : ""}
          </option>
        ))}
      </select>
      <span
        aria-hidden
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-500"
      >
        ▾
      </span>
    </div>
  );
}
