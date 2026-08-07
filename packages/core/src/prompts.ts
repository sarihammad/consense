import type { Mode, PanelAnswer, Role } from "./types";

/**
 * Prompt library. These strings ARE the product (VISION.md §5) — they are
 * version-controlled and intended to be A/B tested. Keep them here, not
 * inlined at call sites.
 */

/** Instruction shared by every panelist so we get clean structured output. */
const PANELIST_OUTPUT_CONTRACT = `
Respond ONLY with a single JSON object, no markdown fencing, of the form:
{
  "recommendation": "<one or two sentence bottom-line answer>",
  "stance": "<your bottom line distilled to the SHORTEST comparable label: for a choice question, the option you'd pick as a lowercase token or two (e.g. 'postgres', 'stay on node'); for a yes/no question, exactly 'yes', 'no', or 'conditional'. This must capture WHICH WAY you land, so that 'use X' and 'avoid X' come out as clearly different stances.>",
  "reasoning": "<your full reasoning, a few short paragraphs>",
  "keyPoints": ["<2-5 load-bearing points>"],
  "selfConfidence": <integer 0-100, how confident you are in the recommendation>
}
Be decisive. If the question is subjective or speculative, still commit to a
recommendation and a stance, but reflect the uncertainty in selfConfidence.`.trim();

const ROLE_FRAMING: Record<Role, string> = {
  optimist:
    "You are the OPTIMIST on an advisory board. Surface the upside, the best realistic case, and why this could go right. Stay honest — do not invent benefits.",
  skeptic:
    "You are the SKEPTIC on an advisory board. Stress-test the idea: failure modes, hidden costs, and what could go wrong. Do not be contrarian for its own sake.",
  analyst:
    "You are the ANALYST on an advisory board. Reason quantitatively where possible — tradeoffs, numbers, expected values, and second-order effects.",
  researcher:
    "Take the EVIDENCE role on an advisory board. From what you already know (you have no live search), separate what's established from what's uncertain, and name what would need to be verified before deciding.",
  expert:
    "Take the SPECIALIST role on an advisory board. Bring depth on whatever domain the question actually concerns, and flag field-specific considerations a generalist would miss — without overstating certainty.",
};

export function panelistPrompt(question: string, mode: Mode, role?: Role): string {
  const roleBlock = role ? `${ROLE_FRAMING[role]}\n\n` : "";
  return `${roleBlock}You are one of several independent AI models on a panel. Answer the user's question independently and in your own voice. Another model will later synthesize the whole panel's answers, so give your genuine, well-reasoned position.

QUESTION:
${question}

${PANELIST_OUTPUT_CONTRACT}`;
}

/** Debate round 2: a panelist critiques the others before the final synthesis. */
export function critiquePrompt(
  question: string,
  own: PanelAnswer,
  others: PanelAnswer[]
): string {
  const otherText = others
    .map((a) => `--- ${a.modelId} said ---\n${a.recommendation}\nReasoning: ${a.reasoning}`)
    .join("\n\n");
  return `You are a panelist in a structured debate. Here is the question, your own first answer, and the other panelists' answers. Critique the others, concede where they are right, and revise your position if warranted.

QUESTION:
${question}

YOUR FIRST ANSWER:
${own.recommendation}

OTHER PANELISTS:
${otherText}

${PANELIST_OUTPUT_CONTRACT}`;
}

/**
 * The synthesizer prompt — turns N independent answers into one Verdict. This
 * is the highest-leverage prompt in the system.
 */
export function synthesizerPrompt(
  question: string,
  answers: PanelAnswer[],
  agreementScore: number,
  mode: Mode
): string {
  const panel = answers
    .filter((a) => !a.failed)
    .map(
      (a) =>
        `### ${a.modelId}${a.role ? ` (role: ${a.role})` : ""}\nRecommendation: ${a.recommendation}\nSelf-confidence: ${a.selfConfidence}\nKey points: ${a.keyPoints.join("; ")}\nReasoning: ${a.reasoning}`
    )
    .join("\n\n");

  const judgeExtra =
    mode === "judge"
      ? `\nThis is JUDGE mode: also decide which single panelist gave the best answer and why (most evidence, most rigor, fewest unwarranted assumptions). Put the winner and reasons at the START of "recommendation".`
      : "";

  return `You are the Consense synthesizer. ${answers.length} expert AI models answered a question independently. Your job is to merge them into ONE trustworthy verdict a person can act on.

You are given a computed AGREEMENT SCORE of ${agreementScore} (0-100), derived from how semantically aligned the models' recommendations are. Treat it as ground truth about alignment. Your "confidence" should be informed by it, but ALSO by:
- how verifiable/factual the question is (cap confidence for subjective or speculative questions — you cannot be 95% sure whether someone should quit their job),
- the quality and consistency of the reasoning (not just the vote count),
- and known model overconfidence (discount inflated self-confidence).

QUESTION:
${question}

PANEL ANSWERS:
${panel}
${judgeExtra}

Respond ONLY with a single JSON object, no markdown fencing:
{
  "recommendation": "<the single clear recommendation, 1-3 sentences, decisive and actionable>",
  "confidence": <integer 0-100, calibrated per the guidance above>,
  "agreements": [{"statement": "<a point where multiple models agreed>", "modelIds": ["<ids that hold it>"]}],
  "disagreements": [{"modelId": "<id>", "position": "<how this model diverged>"}],
  "risks": ["<the key risks or caveats to watch>"],
  "majority": "<e.g. '3/4 recommend: buy' — a one-line vote tally if the question has a yes/no shape, else omit>",
  "missingInfo": ["<1-3 concrete pieces of information NOT in the question that would most change this recommendation if known — be specific to this question, not generic advice>"],
  "disagreementSummary": "<ONLY if disagreements is non-empty: one sentence on WHY the panel split — name the specific differing assumption driving it (e.g. 'Claude assumes rates stay high; GPT assumes a five-year hold'), not a vague abstraction like 'differing risk tolerance'. If the models never state an underlying assumption explicitly, say so plainly rather than inventing one. Omit this field entirely if the panel agrees.>"
}`;
}
