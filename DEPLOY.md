# Deploying Consensus

**Stack: Vercel (Hobby) + Neon Postgres + Upstash Redis, all free tier. $0/month at this scale.**

## Why this stack

The web app (`apps/web`) is also the backend — every "backend" concern (LLM
orchestration, auth, billing webhooks, the database) lives in its Next.js API
routes. There's no separate service to stand up.

Cheapest-long-term options considered:

- **Vercel Hobby + Neon** (chosen) — both have a genuinely permanent free tier
  (not a trial), $0/month for low traffic, and provision together in one CLI
  command via Vercel's Marketplace integration (see below). Neon's HTTP driver
  (`@neondatabase/serverless`) has no connection-pool-exhaustion problem across
  serverless invocations, which a plain `pg`/TCP driver would.
- **A cheap VPS** (Hetzner/DigitalOcean, ~$4-6/mo) — only becomes cheaper than
  $0 once you're already past both platforms' free tiers, and adds OS/patching
  overhead. Not worth it at launch.
- **Cloudflare Pages/Workers** — also free, but Next.js's App Router (SSE
  streaming routes, Node-only deps like `stripe` and `svix`) has real friction
  with the `@cloudflare/next-on-pages` adapter. Higher migration risk for no
  cost savings over Vercel's free tier.

## What's required vs. optional

**Required:** a Postgres database (`DATABASE_URL`). Nothing else — with no
other keys set, the app runs live with an anonymous session, mock LLM
responses, and a dev-mode billing toggle. That's a fully working, demoable
deployment.

**Optional**, each activating independently the moment its keys are set (see
`.env.example` for the full list and what dashboard setting each maps to):
LLM provider keys (OpenAI/Anthropic/Google/DeepSeek), Clerk (auth), Stripe
(web billing), RevenueCat (mobile billing).

## One-time setup (already done for this repo)

```bash
# From the repo root — Vercel needs the monorepo root to see pnpm-workspace.yaml
# and resolve the `workspace:*` dependency on @consensus/core. The actual app
# lives one level down, set via the project's Root Directory.
vercel link --yes --project consensus

# Root Directory must be apps/web, not the repo root itself:
vercel api -X PATCH "/v9/projects/consensus" -F rootDirectory=apps/web

# Provisions a free Neon Postgres project, connects it to this Vercel project,
# and injects DATABASE_URL (and friends) as environment variables automatically.
vercel integration add neon

# Same pattern for rate limiting — provisions Upstash Redis and injects
# KV_REST_API_URL / KV_REST_API_TOKEN. Optional (see lib/ratelimit.ts).
vercel integration add upstash/upstash-kv

# Pull the env vars locally, then create the tables (one-time, and again
# whenever apps/web/src/db/schema.ts changes):
vercel env pull apps/web/.env.local
cd apps/web && pnpm db:push

# Auto-deploy on every push to main:
vercel git connect
```

## Deploying

Once connected, `git push` to `main` deploys automatically. To deploy manually:

```bash
cd apps/web   # or repo root — vercel.json/.vercel/project.json point at the right root either way
vercel deploy --prod
```

## Adding real provider keys later

Set them in the Vercel dashboard (Project → Settings → Environment Variables)
or via CLI:

```bash
vercel env add ANTHROPIC_API_KEY production
vercel env add STRIPE_SECRET_KEY production
# ...etc — see .env.example for the full list
```

No redeploy is required for most of these to take effect on the next request
(env vars are read at request time, not build time) — except `NEXT_PUBLIC_*`
ones (Clerk's publishable key), which are inlined at build time and need a
redeploy after being set.

## Custom domain

Not set up — the app is live at whatever `*.vercel.app` domain Vercel assigned
(`vercel project inspect consensus` shows it, or check the Vercel dashboard).
Buying a domain is a small recurring cost and your call; add one anytime via
`vercel domains add yourdomain.com` then `vercel domains buy`/DNS setup,
no code changes needed (see `lib/url.ts` — it already prefers `APP_URL` /
falls back to Vercel's own production URL).

## Mobile isn't part of this

The Expo app isn't "deployed" the way a website is — going live means an EAS
Build + App Store / Play Store submission, which needs Apple/Google developer
accounts and is a separate, much slower process (review time, not infra cost).
It's unrelated to the "cheapest cloud backend" question — the mobile app just
points at whatever `apps/web` URL is live (`EXPO_PUBLIC_API_URL`).
