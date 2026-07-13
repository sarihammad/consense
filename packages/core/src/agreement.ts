import type { PanelAnswer } from "./types";
import { embed } from "./providers/index";

/**
 * Objective agreement scoring (VISION.md §4). We embed each panelist's
 * recommendation and take the mean pairwise cosine similarity. Four aligned
 * answers → high agreement; a 2-2 split → low. This is a *computed* number, not
 * the synthesizer's opinion — it is shown to the user separately and feeds the
 * calibrated confidence.
 */

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Returns agreement as an integer 0-100. Uses each answer's recommendation plus
 * its key points (the load-bearing content) as the embedded text.
 */
export async function computeAgreement(answers: PanelAnswer[]): Promise<number> {
  const usable = answers.filter((a) => !a.failed);
  if (usable.length < 2) return usable.length === 1 ? 100 : 0;

  const texts = usable.map((a) => `${a.recommendation} ${a.keyPoints.join(" ")}`);
  const vectors = await embed(texts);

  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < vectors.length; i++) {
    for (let j = i + 1; j < vectors.length; j++) {
      sum += cosine(vectors[i]!, vectors[j]!);
      pairs++;
    }
  }
  const mean = pairs === 0 ? 0 : sum / pairs;
  // Cosine on these embeddings tends to sit in a compressed positive band; map
  // it to a fuller 0-100 range so the meter is legible. Clamp defensively.
  const scaled = (mean - 0.15) / (0.95 - 0.15);
  return Math.max(0, Math.min(100, Math.round(scaled * 100)));
}
