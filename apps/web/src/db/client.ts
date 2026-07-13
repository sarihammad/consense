import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "node:path";
import * as schema from "./schema";

/**
 * Singleton SQLite connection. The DB file lives at apps/web/local.db and is
 * created + migrated on first import so `pnpm dev` works with zero setup.
 */
declare global {
  // eslint-disable-next-line no-var
  var __consensusDb: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

function create() {
  const file = process.env.DATABASE_FILE || path.join(process.cwd(), "local.db");
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  migrate(sqlite);
  return drizzle(sqlite, { schema });
}

/** Inline migration — creates tables if absent. Keeps the MVP dependency-free. */
function migrate(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT,
      tier TEXT NOT NULL DEFAULT 'free',
      credits_remaining INTEGER NOT NULL DEFAULT 5,
      credits_reset_at INTEGER NOT NULL DEFAULT 0,
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE TABLE IF NOT EXISTS outcomes (
      id TEXT PRIMARY KEY,
      run_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      result TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE INDEX IF NOT EXISTS outcomes_conf_idx ON outcomes(confidence);
    CREATE UNIQUE INDEX IF NOT EXISTS outcomes_run_idx ON outcomes(run_id);
    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question TEXT NOT NULL,
      mode TEXT NOT NULL,
      model_ids TEXT NOT NULL,
      status TEXT NOT NULL,
      answers TEXT NOT NULL DEFAULT '[]',
      verdict TEXT,
      agreement_score INTEGER,
      confidence INTEGER,
      is_public INTEGER NOT NULL DEFAULT 0,
      share_slug TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE INDEX IF NOT EXISTS runs_user_idx ON runs(user_id, created_at DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS runs_slug_idx ON runs(share_slug);
  `);
}

export const db = globalThis.__consensusDb ?? (globalThis.__consensusDb = create());
export { schema };
