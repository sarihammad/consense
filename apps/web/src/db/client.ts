import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Postgres via Neon's HTTP driver — no connection pool to exhaust across
 * serverless invocations, which is what makes it the right fit for Vercel
 * functions (a pooled TCP driver like `pg` would need external pooling to
 * survive concurrent cold starts). Schema is created once via
 * `pnpm db:push` (drizzle-kit), not on every request — see drizzle.config.ts.
 */
declare global {
  // eslint-disable-next-line no-var
  var __consensusDb: ReturnType<typeof drizzle<typeof schema>> | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Point it at a Postgres database (e.g. a free Neon project) — see .env.example."
    );
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

export const db = globalThis.__consensusDb ?? (globalThis.__consensusDb = create());
export { schema };
