import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Local dev schema (SQLite via Drizzle). Production swaps the driver to Postgres
 * with the same schema shape — see VISION.md §5. JSON-shaped columns (answers,
 * verdict) are stored as text and parsed at the repository boundary.
 */

export const users = sqliteTable("users", {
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
  stripeActive: integer("stripe_active", { mode: "boolean" }).notNull().default(false),

  // ── Mobile subscriptions (RevenueCat — App Store / Play Billing) ───
  /** RevenueCat's app_user_id — set to this same user id at Purchases.configure time. */
  revenueCatAppUserId: text("revenuecat_app_user_id"),
  /** Tier granted by RevenueCat entitlements, independent of Stripe. */
  revenueCatTier: text("revenuecat_tier").notNull().default("free"),
  revenueCatActive: integer("revenuecat_active", { mode: "boolean" }).notNull().default(false),

  createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
});

/** Real-world outcomes reported by users — the fuel for confidence calibration. */
export const outcomes = sqliteTable("outcomes", {
  id: text("id").primaryKey(),
  runId: text("run_id").notNull(),
  userId: text("user_id").notNull(),
  /** worked | didnt | partial */
  result: text("result").notNull(),
  /** Snapshot of the verdict's confidence when the outcome was recorded. */
  confidence: integer("confidence").notNull(),
  createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
});

export const runs = sqliteTable("runs", {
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
  isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
  shareSlug: text("share_slug"),
  createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
});

export type UserRow = typeof users.$inferSelect;
export type RunRow = typeof runs.$inferSelect;
export type OutcomeRow = typeof outcomes.$inferSelect;
