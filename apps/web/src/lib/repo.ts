import { db, schema } from "@/db/client";
import { and, desc, eq } from "drizzle-orm";
import type { Mode, ModelId, PanelAnswer, Run, RunStatus, Verdict } from "@consensus/core";

/**
 * Repository: the only place that reads/writes runs. Serializes the JSON-shaped
 * columns at this boundary so the rest of the app works with typed domain
 * objects (Run) from @consensus/core.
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
    createdAt: new Date(row.createdAt * 1000).toISOString(),
  };
}

export function createRun(input: {
  id: string;
  userId: string;
  question: string;
  mode: Mode;
  modelIds: ModelId[];
}): void {
  db.insert(schema.runs)
    .values({
      id: input.id,
      userId: input.userId,
      question: input.question,
      mode: input.mode,
      modelIds: JSON.stringify(input.modelIds),
      status: "running",
      answers: "[]",
    })
    .run();
}

export function saveResult(
  id: string,
  data: { status: RunStatus; answers: PanelAnswer[]; verdict?: Verdict }
): void {
  db.update(schema.runs)
    .set({
      status: data.status,
      answers: JSON.stringify(data.answers),
      verdict: data.verdict ? JSON.stringify(data.verdict) : null,
      agreementScore: data.verdict?.agreementScore,
      confidence: data.verdict?.confidence,
    })
    .where(eq(schema.runs.id, id))
    .run();
}

export function makePublic(id: string, slug: string): void {
  db.update(schema.runs)
    .set({ isPublic: true, shareSlug: slug })
    .where(eq(schema.runs.id, id))
    .run();
}

export function getRun(id: string): Run | null {
  const row = db.select().from(schema.runs).where(eq(schema.runs.id, id)).get();
  return row ? toRun(row) : null;
}

export function getRunBySlug(slug: string): Run | null {
  const row = db
    .select()
    .from(schema.runs)
    .where(and(eq(schema.runs.shareSlug, slug), eq(schema.runs.isPublic, true)))
    .get();
  return row ? toRun(row) : null;
}

export function listRuns(userId: string, limit = 50): Run[] {
  return db
    .select()
    .from(schema.runs)
    .where(eq(schema.runs.userId, userId))
    .orderBy(desc(schema.runs.createdAt))
    .limit(limit)
    .all()
    .map(toRun);
}

/* ----------------------------- outcomes ----------------------------- */

export function recordOutcome(input: {
  id: string;
  runId: string;
  userId: string;
  result: "worked" | "didnt" | "partial";
  confidence: number;
}): void {
  db.insert(schema.outcomes)
    .values(input)
    .onConflictDoUpdate({
      target: schema.outcomes.runId,
      set: { result: input.result, confidence: input.confidence },
    })
    .run();
}

export function getOutcome(runId: string): schema.OutcomeRow | null {
  return (
    db.select().from(schema.outcomes).where(eq(schema.outcomes.runId, runId)).get() ?? null
  );
}

/* ----------------------------- billing ------------------------------ */

export function setUserTier(userId: string, tier: string): void {
  db.update(schema.users).set({ tier }).where(eq(schema.users.id, userId)).run();
}

export function setStripeIds(
  userId: string,
  ids: { customerId?: string; subscriptionId?: string | null }
): void {
  const patch: Partial<schema.UserRow> = {};
  if (ids.customerId !== undefined) patch.stripeCustomerId = ids.customerId;
  if (ids.subscriptionId !== undefined) patch.stripeSubscriptionId = ids.subscriptionId;
  db.update(schema.users).set(patch).where(eq(schema.users.id, userId)).run();
}

export function findUserByCustomer(customerId: string): schema.UserRow | null {
  return (
    db
      .select()
      .from(schema.users)
      .where(eq(schema.users.stripeCustomerId, customerId))
      .get() ?? null
  );
}
