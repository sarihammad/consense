import { defineConfig } from "drizzle-kit";

/**
 * Schema is synced with `pnpm db:push` (drizzle-kit push) — a one-time/
 * on-change step, not something run on every cold start. Requires
 * DATABASE_URL to point at a real Postgres database (a free Neon project
 * works great) — see .env.example.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
