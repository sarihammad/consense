"use client";

import { MODE_CREDITS, tierAllowsMode, type Mode, type Tier } from "@consensus/core";

const MODE_META: Record<Mode, { label: string; blurb: string }> = {
  consensus: { label: "Consensus", blurb: "Merge every model into one verdict" },
  debate: { label: "Debate", blurb: "Models critique each other, then synthesize" },
  judge: { label: "Judge", blurb: "Score each answer, crown the best" },
  board: { label: "Board", blurb: "An advisory board of assigned roles" },
};

const ORDER: Mode[] = ["consensus", "debate", "judge", "board"];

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
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {ORDER.map((m) => {
        const active = m === value;
        const locked = !tierAllowsMode(tier, m);
        return (
          <button
            key={m}
            type="button"
            disabled={disabled}
            onClick={() => onChange(m)}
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
      })}
    </div>
  );
}
