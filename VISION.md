# Consense

**Big decisions deserve more than one opinion.**

Consense fans a single question out to the world's best language models, lets each reason independently, then synthesizes their answers into one trustworthy recommendation — with an explicit confidence score, the points where every model agreed, and the places they didn't.

---

## 1. The core thesis

The GPT brainstorm nailed the pitch. But I want to be precise about *what the product actually is*, because that determines everything downstream.

**Consense is not a multi-model chat app. It is a decision engine.**

The unit of value is not a conversation — it's a *judgment you can trust*. Anyone can wire up four APIs and show four columns of text. That's the commodity, and it's the thing OpenAI or Poe copies in a weekend. What is genuinely hard, and what people will actually pay for, is the **synthesis layer**: turning four independent, differently-worded, sometimes-contradictory answers into a single calibrated verdict that tells you *how much to trust it and why.*

So the entire product is organized around one screen: **the verdict**. Everything else — the raw model outputs, the debate transcripts, the history — is supporting evidence you can drill into, but the headline is always:

> **Recommendation** · **Confidence 92%** · *where they agreed, where they split, what the risks are.*

### Where I disagree with the brainstorm

A few deliberate departures from the GPT conversation, because I think they make the product better:

1. **Roles should not be bolted to brands.** The idea of "GPT = optimist, Claude = risk analyst" is cute but wrong — it throws away answer quality by forcing a model into a costume, and it makes the output feel like a party trick. Instead, **Advisory Board mode** assigns *roles* (Optimist, Skeptic, Financial Analyst, Researcher) and lets the orchestrator pick the best model for each, or rotates them. The role structure is the value; the brand mapping is noise.

2. **The moat is calibration and trust, not "many models."** The differentiator we invest in is making the confidence number *mean something* — an honest estimate of how strongly the panel's reasoning supports the recommendation, that tracks real outcomes over time. We deliberately do **not** claim "90% means right 90% of the time": for many of these questions correctness is undefined (counterfactual, subjective, or only knowable in hindsight), and four frontier models with correlated training aren't four independent experts. The claim we *can* earn — and the hard, defensible one — is that the number is well-calibrated *relative to the evidence available at the time*, and gets better as outcomes come in.

3. **Both platforms, one brain.** Web and native mobile ship together, but they are thin clients over a single backend. All the intelligence — orchestration, synthesis, API keys — lives server-side in the Next.js app; web and the Expo mobile app both call the same `/api` and share types + the API client from a common `packages/core`. Shareable results (a public verdict link) remain a first-class growth loop the web surface gives us for free.

4. **The answer is a shareable artifact.** Every verdict gets a permalink. "Here's what four AIs concluded about X" is inherently shareable and is the cheapest distribution we have.

---

## 2. What the user sees

### The ask
Stupidly simple. One box.

```
  What would you like help with?
  ┌─────────────────────────────────────────────┐
  │ Should I take the job at the startup or stay │
  │ at my current company?                       │
  └─────────────────────────────────────────────┘

  Mode:  ● Consensus   ○ Debate   ○ Judge   ○ Board

              [  Ask Consense  ]
```

### The thinking state
Live, streaming, honest. The user watches the panel convene.

```
  Convening the panel…

  ⣾ GPT-5.1          reasoning…
  ✓ Claude Opus 4.8  done
  ⣟ Gemini 3 Pro     reasoning…
  ✓ DeepSeek V3      done

  Synthesizing…
```

### The verdict (the whole product)

```
  ┌───────────────────────────────────────────────┐
  │  RECOMMENDATION                                 │
  │                                                 │
  │  Take the startup role — but negotiate a        │
  │  6-month severance floor before you sign.       │
  │                                                 │
  │  ████████████████████░░  CONFIDENCE  84%        │
  └───────────────────────────────────────────────┘

  ✓ WHERE THEY AGREED (4/4)
    • The upside (equity, growth, learning) is real
    • Your current role has plateaued
    • The startup's runway is the key risk to diligence

  ⚠ WHERE THEY SPLIT
    • GPT & Gemini: take it, the risk is manageable
    • Claude: only if you have 12+ months of savings
    • DeepSeek: get the offer in writing first

  ⚑ RISKS TO WATCH
    • Startup has <18 months runway → verify funding
    • Non-compete could limit your exit options

  ┌─ Read every model ──────────────────────────────┐
  │  GPT-5.1  ·  Claude  ·  Gemini  ·  DeepSeek     │
  └─────────────────────────────────────────────────┘

  [ Share verdict ]  [ Ask a follow-up ]  [ Run as Debate ]
```

Clicking any model name expands its full, unedited answer. Nothing is hidden — the synthesis is *auditable*, which is the entire basis of trust.

---

## 3. The four modes

| Mode | What it does | Best for | Cost |
|------|--------------|----------|------|
| **Consensus** | All models answer independently → synthesizer merges into one verdict with agreement/disagreement/confidence. | The default. Most questions. | 1 credit |
| **Debate** | Round 1: models answer. Round 2: each model reads and critiques the others. Round 3: final synthesis incorporating the rebuttals. | High-stakes or contested decisions where you want the reasoning stress-tested. | 3 credits |
| **Judge** | All models answer, then a judge model scores each on evidence, rigor, and assumptions, and declares a winner with reasons. | "Which answer is actually best?" — evaluating quality, not just merging. | 2 credits |
| **Advisory Board** | Roles (Optimist, Skeptic, Analyst, Researcher, Domain Expert) are assigned to models; each answers *in role*; synthesizer produces a balanced board recommendation. | Complex decisions that benefit from deliberately adversarial framing. | 2 credits |

**Majority Vote** is not a separate mode — it's a small always-on widget inside the Consense verdict (`3/4 recommend: Yes`) because on its own it's too thin to be a mode, but it's a great at-a-glance signal.

---

## 4. The confidence score — how we make it mean something

This is the hard part and the moat, so it gets its own section.

Naïve approach (what a clone would ship): ask the synthesizer "how confident are you, 0–100?" and print it. This is uncalibrated theater.

Our approach blends three signals into the displayed confidence:

1. **Agreement (objective).** Embed each model's core recommendation and compute pairwise semantic similarity. Four aligned answers → high agreement; a 2–2 split → low. This is a *computed* number, not a vibe.
2. **Intra-answer certainty.** Each model is asked to self-report confidence in a structured field. We average, but *discount* — models are systematically overconfident, so we apply a calibration curve learned from outcome data over time.
3. **Question type.** Factual/verifiable questions where models agree get a confidence boost; subjective/speculative questions are capped (you can't be 95% sure whether someone should quit their job).

The synthesizer receives all three and produces the final number, but the **agreement component is shown to the user separately** (`Models aligned: 92%`) so the confidence isn't a black box. Over time, for verifiable questions, we log outcomes and tune the calibration curve — that dataset is a genuine, compounding moat no clone starts with.

---

## 5. Architecture

```
        ┌──────────────┐
        │   Web app    │  Next.js (App Router) + React + Tailwind
        │  (streaming) │  shadcn/ui, SSE for live panel state
        └──────┬───────┘
               │  POST /api/ask  (SSE stream back)
        ┌──────▼───────────────────────────────────┐
        │        Orchestrator (Route Handler)        │
        │                                            │
        │   1. Auth + rate-limit + credit check      │
        │   2. Fan out concurrently ─┐               │
        └────────────────────────────┼──────────────┘
                                     │
          ┌──────────┬──────────┬────┴─────┬──────────┐
          ▼          ▼          ▼          ▼          ▼
       OpenAI    Anthropic    Google    DeepSeek   (adapter
       GPT-5.1   Claude 4.8   Gemini 3   V3         registry)
          │          │          │          │
          └──────────┴────┬─────┴──────────┘
                          ▼
                 Normalize each answer
                 → {recommendation, reasoning,
                    self_confidence, key_points}
                          │
                 Compute agreement (embeddings)
                          │
                 Synthesizer (Claude Opus 4.8)
                 → structured verdict JSON
                          │
                 Stream verdict + persist
                          ▼
                     Postgres + object store
```

### Key design decisions

- **Thin, direct provider adapters** (one per provider, in `providers/live.ts`) behind a single `complete()` interface, so adding a model is registering one adapter, not rewriting the pipeline. We deliberately don't wrap everything in a generic LLM framework — providers genuinely differ (structured output, reasoning controls, retries, timeouts), and the thin adapter keeps those differences honest. Models live in a **registry** (`models.ts`) with metadata (id, provider, cost, tier, enabled) — this is what lets us swap models as new ones ship without touching orchestration.
- **Everything is concurrent.** All panelists are called in parallel with `Promise.allSettled` — one slow or failing provider degrades gracefully (the verdict notes "3 of 4 responded") rather than blocking.
- **Streaming end-to-end.** The panel-status UI is driven by SSE events (`model_started`, `model_done`, `synthesizing`, `verdict_chunk`) so the app feels alive during the ~10–30s a full run takes.
- **Structured output.** Panelists return JSON (recommendation, confidence, key points) via structured-output mode, so the synthesizer works on clean data, not prose scraping.
- **Synthesizer = a strong reasoning model** (Claude Opus 4.8 by default) with a carefully engineered prompt and JSON schema for the verdict. This prompt *is* the product; it lives in version control and is A/B tested.
- **Idempotent, cacheable runs.** A run is keyed by (question, mode, model-set). Identical asks can be served from cache (with a "refresh" option), which cuts cost dramatically.

### Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 (App Router), TypeScript | One codebase for UI + API, first-class streaming, easy deploy |
| UI | Tailwind + shadcn/ui | Fast, clean, accessible components |
| LLM plumbing | Direct provider adapters | Thin per-provider `complete()` over OpenAI/Anthropic/Google/DeepSeek REST |
| Synthesizer | Claude Opus 4.8 | Strongest structured reasoning for the merge step |
| Auth | Clerk | One project, shared by web (cookie session) and mobile (Bearer token); standard email/password + Google/Apple OAuth |
| DB | Postgres (Neon/Supabase) + Drizzle | Serverless-friendly, typed queries |
| Payments | Stripe (web) + RevenueCat (mobile) | Two rails reconciled server-side into one effective tier per user — see §5a |
| Cache/limits | Upstash Redis | Rate limiting + run cache |
| Mobile | Expo (React Native) | Native iOS/Android over the same backend API |
| Monorepo | pnpm workspaces | `packages/core` shared by `apps/web` + `apps/mobile` |
| Deploy | Vercel (web/API) + EAS (mobile) | Native for Next.js, edge streaming |

### Monorepo layout

```
consense/
├─ packages/
│  └─ core/          shared types, model registry, provider adapters,
│                    orchestrator, synthesizer, agreement calc, API client
├─ apps/
│  ├─ web/           Next.js — UI + the /api backend (the only place keys live)
│  └─ mobile/        Expo — UI only, calls apps/web's API
└─ pnpm-workspace.yaml
```

> **Dev note:** persistence is Postgres (Neon's serverless HTTP driver, via Drizzle) in every environment, including local dev — a free Neon project takes one command to provision (see DEPLOY.md) and there's no separate local-only code path to maintain. Provider adapters default to **mock** responses with no keys set; real provider keys go live via env with no pipeline changes, since both sit behind the adapter/registry interfaces.

### §5a — Combining Stripe (web) and RevenueCat (mobile) subscriptions

Two different rails sell the same tiers, so they need reconciling into one entitlement per user rather than each independently owning `users.tier`:

- **Identity is the join key.** RevenueCat's `appUserID` is set to the same Clerk user id used everywhere else (`Purchases.configure({ appUserID: clerkUserId })`), so a purchase made in the iOS/Android app and a subscription made on the web both reference the *same* row — no separate account-linking flow.
- **Each rail is tracked independently** (`stripeTier`/`stripeActive`, `revenueCatTier`/`revenueCatActive`). Neither webhook needs to know the other rail exists.
- **The effective tier is always the higher of the two**, recomputed on every webhook. This means: subscribing on the web then opening the app doesn't lose Pro access; an expired mobile trial doesn't downgrade someone paying via Stripe; whichever rail is currently active wins.
- **RevenueCat webhooks only grant/revoke on events that actually change entitlement.** `CANCELLATION` (auto-renew off) and `BILLING_ISSUE` (grace period) do *not* end access — only `EXPIRATION` does, per RevenueCat's own guidance, since the user is still entitled until then.
- **Never trust the client for purchase state.** After a mobile purchase, the app calls a backend endpoint that re-fetches the subscriber record from RevenueCat's REST API (using the secret key) rather than trusting the client-reported result — the webhook and this endpoint are the only two ways a tier is ever granted.

### Data model (sketch)

```
users        (id, email, tier, credits_remaining, stripe_customer_id, …)
runs         (id, user_id, question, mode, model_set, status, created_at, is_public, share_slug)
answers      (id, run_id, model_id, recommendation, reasoning, self_confidence, key_points, latency_ms, tokens)
verdicts     (id, run_id, recommendation, confidence, agreement_score, agreements[], disagreements[], risks[])
outcomes     (id, run_id, user_reported_result, created_at)   -- fuels calibration
```

---

## 6. Feature set

### MVP (v1) — the thing we build first
- Single-question ask box with mode selector
- **Consensus mode** with 4 models (GPT, Claude, Gemini, DeepSeek)
- Live streaming panel status
- Verdict card: recommendation, computed agreement, confidence, agreements, disagreements, risks
- Drill-into any model's full answer
- Auth + run history
- Free tier with daily limit
- Shareable public verdict permalinks

### v1.1 — depth (done)
- **Debate**, **Judge**, and **Advisory Board** modes
- **Clerk auth** — standard email/password + Google/Apple OAuth, web + mobile
- **Stripe (web) + RevenueCat (mobile) billing**, reconciled into one effective tier (§5a)
- **Outcome tracking → calibration loop** ("Did buying the house work out?") — shipped ahead of schedule since it's the moat (§4)
- Model selection (pick which models sit on your panel)

### v2 — moat & expansion
- Follow-up questions (threaded on a run, panel re-convenes with context)
- File & image inputs (the panel reads your PDF/contract/chart)
- Voice input
- Saved "boards" (reusable role panels for recurring decision types)
- API access for developers
- Decision templates (Job offer, House purchase, Investment, Medical second opinion, Code review)

---

## 7. Pricing

Two tiers: a bounded free trial, and one Pro plan that carries everything —
no thin middle tier with weak differentiation from either side.

| | **Free** | **Pro — $29/mo** |
|---|---|---|
| Consensus verdicts | 10 / month | Unlimited* |
| Modes | Consensus only | All modes — Debate, Judge, Advisory Board |
| Model panel | Standard 4 | Standard 4, or choose your own |
| History | 7 days | Unlimited |
| Export (Markdown) | — | ✓ |
| Shareable verdicts | ✓ | ✓ |

*\*Fair-use ceiling to cap runaway model spend.*

Credits still meter internally to real cost (Consensus = 1, Judge/Board = 2,
Debate = 3 — a Debate run calls the models 2–3× as often), but this is
deliberately kept out of the marketing surface and the per-mode UI: showing
users a running credit cost invites exactly the wrong instinct — rationing
usage on the questions that matter most. The monthly allowance is what's
marketed; credits are the internal accounting underneath it.

An earlier version of this pricing had a third "Power" tier at the same $29
gating custom panels/export/unlimited above a thinner $15 Pro. It's retired:
Pro absorbed everything Power used to gate, at the price that already
reflected that value, rather than asking users to evaluate three tiers where
two were mostly the same tool.

---

## 8. The moat (the honest part)

The brainstorm's biggest worry was right: "ask all of them" is copyable. Here's how we stay ahead of a fast-follow from Poe or a provider:

1. **Calibration data.** Every outcome logged makes our confidence number more trustworthy than a clone's day-one guess. This compounds and can't be copied — it's a dataset.
2. **Synthesis quality.** The verdict prompt, the agreement computation, the structured pipeline — this is real engineering that a "Compare" toggle bolted onto an existing chat app won't match.
3. **Neutrality is a wedge no provider can occupy.** OpenAI will never build a great "and here's why Claude was more nuanced than us" feature. We are structurally credible *because* we don't own a model. That's a permanent position none of the labs can take.
4. **Decision-first product surface.** Templates, boards, outcome tracking, shareable verdicts — a decision engine, not a chat window. By the time it's copied, we're a workflow, not a feature.

---

## 9. Why this is worth building

Even in the modest case where it never becomes a company, it's a portfolio piece that demonstrates: distributed multi-provider orchestration, concurrent streaming, structured LLM synthesis, calibration modeling, subscriptions and metered billing, and production AI infrastructure. That's a far stronger story than "another AI chat app."

And in the good case, it's a genuinely useful tool that does the tedious thing every power user already does by hand — ask several models and merge the answers — automatically, and with a trust signal attached.

---

## 10. Proposed build order

1. **Scaffold** — Next.js + TS + Tailwind + shadcn, model registry, provider adapters.
2. **Orchestrator** — fan-out, normalize, `Promise.allSettled` resilience (start with mocked keys, then real).
3. **Synthesizer** — verdict prompt + JSON schema + agreement computation.
4. **UI** — ask box → streaming panel → verdict card → model drill-down.
5. **Persistence + auth** — runs/answers/verdicts, history, share links.
6. **Modes** — Debate, Judge, Board.
7. **Billing** — Stripe, credits, tiers.
8. **Polish** — empty states, errors, mobile-responsive, share OG images.

---

*Approve this and I'll start at step 1. Tell me what to change and I'll revise the spec first.*
