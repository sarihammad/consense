import { db, schema } from "@/db/client";
import { and, desc, eq, isNotNull, lt } from "drizzle-orm";
import {
  AGREEMENT_VERSION,
  getModel,
  PIPELINE_VERSION,
  PROMPT_VERSION,
  SYNTHESIZER_MODEL_ID,
  SYNTHESIZER_MODEL_ID_LITE,
  type Mode,
  type ModelId,
  type PanelAnswer,
  type Run,
  type RunStatus,
  type Verdict,
} from "@consense/core";

/**
 * Repository: the only place that reads/writes runs. Serializes the JSON-shaped
 * columns at this boundary so the rest of the app works with typed domain
 * objects (Run) from @consense/core. Postgres (via Neon's HTTP driver) is a
 * network database, so every call here is async — unlike the sqlite driver
 * this replaced, there is no synchronous escape hatch.
 */

function toRun(row: schema.RunRow): Run {
  return {
    id: row.id,
    userId: row.userId,
    question: row.question,
    mode: row.mode as Mode,
    modelIds: JSON.parse(row.modelIds) as ModelId[],
    status: row.status as RunStatus,
    answers: JSON.parse(row.answers) as PanelAnswer[],
    verdict: row.verdict ? (JSON.parse(row.verdict) as Verdict) : undefined,
    isPublic: row.isPublic,
    shareSlug: row.shareSlug ?? undefined,
    parentRunId: row.parentRunId ?? undefined,
    imageUrls: row.imageUrls ? (JSON.parse(row.imageUrls) as string[]) : undefined,
    createdAt: new Date(row.createdAt * 1000).toISOString(),
  };
}

export async function createRun(input: {
  id: string;
  userId: string;
  question: string;
  mode: Mode;
  modelIds: ModelId[];
  parentRunId?: string;
  imageUrls?: string[];
}): Promise<void> {
  // Matches orchestrator.ts's own choice of synthesizer, computed the same
  // way (from the panel actually being run) so this provenance field is
  // accurate rather than always claiming the flagship synthesizer.
  const synthesizerModel = input.modelIds.every((id) => getModel(id)?.tier === "lite")
    ? SYNTHESIZER_MODEL_ID_LITE
    : SYNTHESIZER_MODEL_ID;

  await db.insert(schema.runs).values({
    id: input.id,
    userId: input.userId,
    question: input.question,
    mode: input.mode,
    modelIds: JSON.stringify(input.modelIds),
    status: "running",
    answers: "[]",
    pipelineVersion: PIPELINE_VERSION,
    promptVersion: PROMPT_VERSION,
    agreementVersion: AGREEMENT_VERSION,
    synthesizerModel,
    parentRunId: input.parentRunId,
    imageUrls: input.imageUrls?.length ? JSON.stringify(input.imageUrls) : undefined,
  });
}

export async function saveResult(
  id: string,
  data: { status: RunStatus; answers: PanelAnswer[]; verdict?: Verdict }
): Promise<void> {
  await db
    .update(schema.runs)
    .set({
      status: data.status,
      answers: JSON.stringify(data.answers),
      verdict: data.verdict ? JSON.stringify(data.verdict) : null,
      agreementScore: data.verdict?.agreementScore,
      confidence: data.verdict?.confidence,
    })
    .where(eq(schema.runs.id, id));
}

export async function makePublic(id: string, slug: string): Promise<void> {
  await db.update(schema.runs).set({ isPublic: true, shareSlug: slug }).where(eq(schema.runs.id, id));
}

export async function getRun(id: string): Promise<Run | null> {
  const rows = await db.select().from(schema.runs).where(eq(schema.runs.id, id));
  return rows[0] ? toRun(rows[0]) : null;
}

export async function getRunBySlug(slug: string): Promise<Run | null> {
  const rows = await db
    .select()
    .from(schema.runs)
    .where(and(eq(schema.runs.shareSlug, slug), eq(schema.runs.isPublic, true)));
  return rows[0] ? toRun(rows[0]) : null;
}

export async function listRuns(userId: string, limit = 50): Promise<Run[]> {
  const rows = await db
    .select()
    .from(schema.runs)
    .where(eq(schema.runs.userId, userId))
    .orderBy(desc(schema.runs.createdAt))
    .limit(limit);
  return rows.map(toRun);
}

/* ----------------------------- outcomes ----------------------------- */

export async function recordOutcome(input: {
  id: string;
  runId: string;
  userId: string;
  result: "worked" | "didnt" | "partial";
  confidence: number;
}): Promise<void> {
  await db
    .insert(schema.outcomes)
    .values(input)
    .onConflictDoUpdate({
      target: schema.outcomes.runId,
      set: { result: input.result, confidence: input.confidence },
    });
}

export async function getOutcome(runId: string): Promise<schema.OutcomeRow | null> {
  const rows = await db.select().from(schema.outcomes).where(eq(schema.outcomes.runId, runId));
  return rows[0] ?? null;
}

/* ----------------------------- billing ------------------------------ */
// Dual-source subscription tracking (Stripe web + RevenueCat mobile) lives in
// lib/subscriptions.ts, which reconciles both into a single effective tier.

/** Attach a Stripe customer id before the subscription itself exists yet. */
export async function setStripeCustomerId(userId: string, customerId: string): Promise<void> {
  await db.update(schema.users).set({ stripeCustomerId: customerId }).where(eq(schema.users.id, userId));
}

/* ---------------------------- feedback ------------------------------ */

export async function submitFeedback(input: {
  id: string;
  userId: string | null;
  email?: string;
  message: string;
}): Promise<void> {
  await db.insert(schema.feedback).values({
    id: input.id,
    userId: input.userId,
    email: input.email ?? null,
    message: input.message,
  });
}

/* ------------------------------ images ------------------------------- */

/** Runs with attached images older than the given cutoff — see
 *  /api/cron/cleanup-images. Only ever reads/clears the imageUrls column,
 *  never touches the rest of the run. */
export async function findRunsWithImagesOlderThan(
  cutoffEpochSeconds: number
): Promise<{ id: string; imageUrls: string[] }[]> {
  const rows = await db
    .select({ id: schema.runs.id, imageUrls: schema.runs.imageUrls })
    .from(schema.runs)
    .where(and(isNotNull(schema.runs.imageUrls), lt(schema.runs.createdAt, cutoffEpochSeconds)));
  return rows
    .filter((r): r is { id: string; imageUrls: string } => Boolean(r.imageUrls))
    .map((r) => ({ id: r.id, imageUrls: JSON.parse(r.imageUrls) as string[] }));
}

/** Clears a run's image URLs once the underlying blobs are deleted, so a
 *  later cleanup pass doesn't try to delete them again. */
export async function clearRunImages(id: string): Promise<void> {
  await db.update(schema.runs).set({ imageUrls: null }).where(eq(schema.runs.id, id));
}

/* ----------------------------- events ------------------------------- */

/** Fire-and-forget product event. Never throws — analytics must not break the app. */
export async function logEvent(input: {
  id: string;
  userId: string;
  name: string;
  meta?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.insert(schema.events).values({
      id: input.id,
      userId: input.userId,
      name: input.name,
      meta: input.meta ? JSON.stringify(input.meta) : null,
    });
  } catch {
    /* never let analytics failure surface to the user */
  }
}
