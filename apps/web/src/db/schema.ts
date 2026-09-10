import { sql } from "drizzle-orm";
import { boolean, integer, pgTable, text } from "drizzle-orm/pg-core";

/**
 * Production schema (Postgres via Neon, see db/client.ts). JSON-shaped columns
 * (answers, verdict) are stored as text and parsed at the repository
 * boundary. Timestamps are unix-epoch-seconds integers (not native `timestamp`
 * columns) so the app layer's date math stays identical regardless of driver.
 */

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email"),
  /** Effective tier — the higher of the two subscription sources below. */
  tier: text("tier").notNull().default("free"),
  creditsRemaining: integer("credits_remaining").notNull().default(5),
  creditsResetAt: integer("credits_reset_at").notNull().default(0),

  // ── Web subscriptions (Stripe) ──────────────────────────────────────
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  /** Tier granted by the Stripe subscription, independent of RevenueCat. */
  stripeTier: text("stripe_tier").notNull().default("free"),
  stripeActive: boolean("stripe_active").notNull().default(false),

  // ── Mobile subscriptions (RevenueCat — App Store / Play Billing) ───
  /** RevenueCat's app_user_id — set to this same user id at Purchases.configure time. */
  revenueCatAppUserId: text("revenuecat_app_user_id"),
  /** Tier granted by RevenueCat entitlements, independent of Stripe. */
  revenueCatTier: text("revenuecat_tier").notNull().default("free"),
  revenueCatActive: boolean("revenuecat_active").notNull().default(false),

  createdAt: integer("created_at")
    .notNull()
    .default(sql`extract(epoch from now())::integer`),
});

/** Real-world outcomes reported by users — the fuel for confidence calibration. */
export const outcomes = pgTable("outcomes", {
  id: text("id").primaryKey(),
  runId: text("run_id").notNull().unique(),
  userId: text("user_id").notNull(),
  /** worked | didnt | partial */
  result: text("result").notNull(),
  /** Snapshot of the verdict's confidence when the outcome was recorded. */
  confidence: integer("confidence").notNull(),
  createdAt: integer("created_at")
    .notNull()
    .default(sql`extract(epoch from now())::integer`),
});

export const runs = pgTable("runs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  question: text("question").notNull(),
  mode: text("mode").notNull(),
  modelIds: text("model_ids").notNull(), // JSON string[]
  status: text("status").notNull(),
  answers: text("answers").notNull().default("[]"), // JSON PanelAnswer[]
  verdict: text("verdict"), // JSON Verdict | null
  agreementScore: integer("agreement_score"),
  confidence: integer("confidence"),
  // Pipeline provenance (see @consense/core versions.ts) — which system
  // produced this verdict, so outcome/calibration data stays comparable across
  // prompt/model/agreement changes.
  pipelineVersion: text("pipeline_version"),
  promptVersion: text("prompt_version"),
  agreementVersion: text("agreement_version"),
  synthesizerModel: text("synthesizer_model"),
  isPublic: boolean("is_public").notNull().default(false),
  shareSlug: text("share_slug").unique(),
  /** The run this one followed up on, if it was asked as a follow-up. */
  parentRunId: text("parent_run_id"),
  /** Blob URLs of images attached to the question, if any (Pro-only). */
  imageUrls: text("image_urls"), // JSON string[] | null
  createdAt: integer("created_at")
    .notNull()
    .default(sql`extract(epoch from now())::integer`),
});

/**
 * Minimal product-analytics log — no third-party provider wired up yet, just
 * enough to answer the questions that actually decide what to build next
 * (activation, repeat-ask rate, mode mix by tier, share rate, return rate).
 * Query directly with SQL until the event volume justifies a real dashboard.
 */
export const events = pgTable("events", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  meta: text("meta"), // JSON, small and optional — e.g. {"mode":"consensus"}
  createdAt: integer("created_at")
    .notNull()
    .default(sql`extract(epoch from now())::integer`),
});

/**
 * Free-text feedback/testimonials submitted from the footer box. No admin UI
 * yet — query directly (e.g. `select * from feedback order by created_at
 * desc`) until there's enough volume to justify one.
 */
export const feedback = pgTable("feedback", {
  id: text("id").primaryKey(),
  /** Null for anonymous submissions — feedback doesn't require an account. */
  userId: text("user_id"),
  /** Optional — only if they want a reply or to be credited for a quote. */
  email: text("email"),
  message: text("message").notNull(),
  createdAt: integer("created_at")
    .notNull()
    .default(sql`extract(epoch from now())::integer`),
});

export type UserRow = typeof users.$inferSelect;
export type RunRow = typeof runs.$inferSelect;
export type OutcomeRow = typeof outcomes.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type FeedbackRow = typeof feedback.$inferSelect;
