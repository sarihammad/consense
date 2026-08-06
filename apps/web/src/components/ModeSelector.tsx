"use client";

import { useState } from "react";
import { MODE_CREDITS, tierAllowsMode, type Mode, type Tier } from "@consense/core";

export const MODE_META: Record<Mode, { label: string; blurb: string }> = {
  consensus: { label: "Consensus", blurb: "Merge every model into one verdict" },
  debate: { label: "Debate", blurb: "Models critique each other, then synthesize" },
  judge: { label: "Judge", blurb: "Score each answer, crown the best" },
  board: { label: "Advisory Board", blurb: "Assigned expert roles, each weighs in" },
};

const ADVANCED: Mode[] = ["debate", "judge", "board"];

function ModeCard({
  m,
  active,
  locked,
  disabled,
  onClick,
}: {
  m: Mode;
  active: boolean;
  locked: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={locked ? `${MODE_META[m].label} is a Pro mode` : MODE_META[m].blurb}
      className={`group relative rounded-xl border px-3 py-2.5 text-left transition-all disabled:opacity-50 ${
        active
          ? "border-brand/60 bg-brand/15 shadow-[0_0_0_1px_rgba(109,94,252,0.2)]"
          : "border-ink-line bg-ink-raised/40 hover:border-slate-600 hover:bg-ink-hover"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{MODE_META[m].label}</span>
        <span className="text-[10px] text-slate-500">
          {locked ? "🔒" : `${MODE_CREDITS[m]}cr`}
        </span>
      </div>
      <p className="mt-0.5 text-[11px] leading-tight text-slate-500">{MODE_META[m].blurb}</p>
    </button>
  );
}

/**
 * Consensus is the one obvious path — a new user shouldn't have to weigh four
 * unfamiliar options before asking their first question. The other three stay
 * fully available (they justify the paid tiers), just one click deeper —
 * discovered after seeing what Consensus does, not before.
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
  const [expanded, setExpanded] = useState(() => value !== "consensus");

  return (
    <div>
      <ModeCard
        m="consensus"
        active={value === "consensus"}
        locked={false}
        disabled={disabled}
        onClick={() => onChange("consensus")}
      />

      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          disabled={disabled}
          className="mt-2 text-[11px] text-slate-500 underline decoration-dotted underline-offset-2 hover:text-slate-300 disabled:opacity-50"
        >
          Need deeper analysis? Debate, Judge, and Advisory Board →
        </button>
      ) : (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {ADVANCED.map((m) => (
            <ModeCard
              key={m}
              m={m}
              active={value === m}
              locked={!tierAllowsMode(tier, m)}
              disabled={disabled}
              onClick={() => onChange(m)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
