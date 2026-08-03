# Consense

**Big decisions deserve more than one opinion.**

Consense fans a single question out to the best language models, lets each reason
independently, then synthesizes their answers into one trustworthy verdict — with a
calibrated confidence score, the points where every model agreed, and where they didn't.

See [VISION.md](./VISION.md) for the full product spec, architecture, and pricing.

## Monorepo layout

```
consense/
├─ packages/
│  └─ core/          shared brain: types, model registry, provider adapters,
│                    orchestrator, synthesizer, agreement calc, streaming client
├─ apps/
│  ├─ web/           Next.js — UI + the /api backend (the only place keys live)
│  └─ mobile/        Expo (React Native) — UI over the same backend API
```

Web and mobile are thin clients; all intelligence lives in `packages/core`, invoked
server-side by the web app's API routes and consumed by both surfaces via the shared
cross-platform streaming client.

## Quick start

The only required setup is a Postgres database — a free [Neon](https://neon.tech)
project works well (see [DEPLOY.md](./DEPLOY.md) for the one-command version via the
Vercel↔Neon integration). Everything else (LLM keys, auth, billing) is optional.

```bash
pnpm install

# apps/web/.env.local
echo "DATABASE_URL=postgres://..." > apps/web/.env.local

# Create the tables (one-time, and again whenever schema.ts changes)
pnpm db:push

# Web (http://localhost:3000). Runs against MOCK models with zero API keys.
CONSENSE_FORCE_MOCK=1 pnpm dev

# Mobile (Expo). Point it at the running web backend.
pnpm dev:mobile
```

### Going live (real models)

Set any of these env vars for `apps/web` and the matching provider swaps from mock to
live automatically — no code changes (see `packages/core/src/providers`):

```
OPENAI_API_KEY=...       # also enables real embeddings for agreement scoring
ANTHROPIC_API_KEY=...     # the default synthesizer model
GOOGLE_API_KEY=...
DEEPSEEK_API_KEY=...
```

With no keys set (or `CONSENSE_FORCE_MOCK=1`), the full pipeline runs on deterministic
mock answers so the whole product is demoable offline.

### Auth (Clerk) and subscriptions (Stripe + RevenueCat)

Auth is Clerk — standard email/password plus Google + Apple OAuth, shared by web and
mobile via one project. **Sign-in is always optional**: every visitor gets a working
anonymous session (the free trial — a few questions/day, no account needed) whether or
not Clerk is configured. With `CLERK_SECRET_KEY` and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
set, signing in additionally gets you a persistent, cross-device identity — needed for
subscriptions and history that follows you between devices — but it's never required
just to ask a question. Enable Google/Apple as "social connections" in the Clerk
dashboard — their buttons then just appear, no code changes needed.

Subscriptions are two rails reconciled into one effective tier per user
(`apps/web/src/lib/subscriptions.ts`):

- **Web** — Stripe Checkout, same as before.
- **Mobile** — RevenueCat, wrapping App Store / Play Billing. `Purchases.configure` is
  called with `appUserID` set to the user's own Clerk id, so a RevenueCat webhook event
  and a Stripe webhook event both key off the *same* user row — no separate
  account-linking step.
- Each rail's tier/active state is tracked independently; the **effective tier is
  always the higher of the two**, so subscribing on one platform is never undone by the
  other's webhook (e.g. an expired mobile trial doesn't downgrade someone paying via
  Stripe on the web).

Both auth and both subscription rails default to a working keyless/dev mode — see
`.env.example` for every variable and what dashboard setting it maps to.

### Rate limiting

Per-session daily credits are the primary limiter, but they reset for free by
clearing cookies — so `/api/ask` also checks an IP-based sliding-window limit via
Upstash Redis (`KV_REST_API_URL`/`KV_REST_API_TOKEN`), as defense-in-depth
underneath the credit system. No-ops (always allows) with no Upstash configured.

## The pipeline

```
question ──▶ orchestrator ──▶ fan out to panel (concurrent, Promise.allSettled)
                                     │
                              normalize answers (structured JSON)
                                     │
                              compute agreement (embeddings, objective)
                                     │
                              synthesize verdict (strong reasoning model)
                                     │
                              stream events ──▶ web UI + mobile
```

## Scripts

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Run the web app (add `CONSENSE_FORCE_MOCK=1` for keyless demo) |
| `pnpm dev:mobile` | Start the Expo mobile app |
| `pnpm build` | Production build of core + web |
| `pnpm typecheck` | Typecheck every workspace |
| `pnpm test` | Unit tests for the core pipeline (calibration, agreement, tier gating, JSON parsing) |
| `pnpm --filter @consense/web db:push` | Sync `schema.ts` to the database (drizzle-kit) |
| `pnpm --filter @consense/web db:studio` | Browse the database in Drizzle Studio |

## Modes

| Mode | Credits | What it does |
|------|:-------:|--------------|
| Consensus | 1 | Independent answers merged into one verdict |
| Judge | 2 | Scores each answer and crowns the best |
| Board | 2 | Assigns advisory-board roles (optimist, skeptic, …) |
| Debate | 3 | Models critique each other, then synthesize |

## Status

Runnable end-to-end against mocks, on web and mobile:

- **The full Consense loop** — concurrent fan-out, embedding-based agreement, a
  synthesized verdict with calibrated confidence, live streaming panel
- **All four modes** — Consensus, Debate, Judge, Board (with role assignment)
- **Sessions & history** — anonymous sessions, per-tier daily credits, run history,
  shareable verdict permalinks
- **Auth** — Clerk (standard email/password + Google/Apple OAuth) across web and
  mobile, with a working anonymous-session fallback when unconfigured
- **Billing** — Stripe (web) + RevenueCat (mobile), reconciled server-side into one
  effective tier per user; tier/mode gating; a keyless dev-upgrade path so the whole
  flow is testable locally
- **Outcome-based calibration** — users report how verdicts turned out; a learned
  reliability curve feeds back into every new confidence score (VISION.md §4)
- **Live or mock** — set any provider key and that model goes live automatically; the
  header shows which mode you're in

Next: file/image inputs, saved boards, and native mobile polish (VISION.md §6).

## Deploying

Live at **https://consense-sari-hammads-projects.vercel.app**. See [DEPLOY.md](./DEPLOY.md) —
the web app deploys to Vercel with a Neon Postgres database and Upstash Redis for
rate limiting, all on permanently-free tiers at this scale.
