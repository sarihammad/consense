import type { Mode } from "@consense/core";

/**
 * Display copy for each mode. Deliberately NOT in ModeSelector.tsx (a "use
 * client" file) — a Server Component importing a value from a client-directive
 * module gets Next's client-reference stub instead of the real object, which
 * silently breaks plain-data lookups like MODE_META[mode]. Keeping data here,
 * in a plain module, makes it safe to import from either side of that boundary.
 */
export const MODE_META: Record<Mode, { label: string; blurb: string }> = {
  consensus: { label: "Consensus", blurb: "Merge every model into one verdict" },
  debate: { label: "Debate", blurb: "Models critique each other, then synthesize" },
  judge: { label: "Judge", blurb: "Score each answer, crown the best" },
  board: { label: "Advisory Board", blurb: "Assigned expert roles, each weighs in" },
};
