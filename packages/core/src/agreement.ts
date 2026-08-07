import type { PanelAnswer } from "./types";
import { embed } from "./providers/index";

/**
 * Agreement scoring (VISION.md §4). We cluster the panel by *stance* — the
 * short, comparable bottom line each model committed to — and score by how
 * large the dominant bloc is. This deliberately does NOT embed full
 * recommendation prose: "use Postgres because transactions matter" and "avoid
 * Postgres despite its transactions" are near-identical as text but opposite
 * as recommendations, and the old text-similarity approach scored them as
 * agreeing. Stances make which-way-they-landed the thing being compared.
 *
 * Embeddings are still used, but only to merge near-duplicate *phrasings* of
 * the same stance (e.g. "postgres" ≈ "postgresql"), never to decide whether
 * two models agree.
 */

const MERGE_THRESHOLD = 0.88; // only fold together genuinely equivalent phrasings

function normalizeStance(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ");
}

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

/** Returns agreement as an integer 0-100: how close to unanimous the leading stance is. */
export async function computeAgreement(answers: PanelAnswer[]): Promise<number> {
  const usable = answers.filter((a) => !a.failed);
  if (usable.length < 2) return usable.length === 1 ? 100 : 0;

  const stances = usable.map((a) => normalizeStance(a.stance || a.recommendation));

  // Union-find over the answers; start by merging identical normalized stances.
  const parent = stances.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  const union = (i: number, j: number) => {
    parent[find(i)] = find(j);
  };
  for (let i = 0; i < stances.length; i++) {
    for (let j = i + 1; j < stances.length; j++) {
      if (stances[i] === stances[j]) union(i, j);
    }
  }

  // Merge near-duplicate phrasings of distinct stances via embeddings. Only the
  // distinct labels get embedded, and only very-high-similarity pairs merge, so
  // opposing stances the model kept lexically distinct stay separate.
  const distinct = [...new Set(stances)];
  if (distinct.length > 1) {
    try {
      const vecs = await embed(distinct);
      const idxOf = new Map(distinct.map((s, k) => [s, k]));
      for (let a = 0; a < distinct.length; a++) {
        for (let b = a + 1; b < distinct.length; b++) {
          if (cosine(vecs[a]!, vecs[b]!) >= MERGE_THRESHOLD) {
            // link one representative answer from each of these two stance groups
            const ia = stances.indexOf(distinct[a]!);
            const ib = stances.indexOf(distinct[b]!);
            if (ia >= 0 && ib >= 0) union(ia, ib);
          }
        }
      }
      void idxOf;
    } catch {
      /* no embeddings available — exact-stance clustering still holds */
    }
  }

  // Largest cluster of k out of n → (k-1)/(n-1): unanimous = 100, all-different = 0.
  const sizes = new Map<number, number>();
  for (let i = 0; i < stances.length; i++) {
    const r = find(i);
    sizes.set(r, (sizes.get(r) ?? 0) + 1);
  }
  const largest = Math.max(...sizes.values());
  const n = usable.length;
  return Math.round(((largest - 1) / (n - 1)) * 100);
}
