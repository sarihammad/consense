import {
  MAX_IMAGES_PER_QUESTION,
  MODE_CREDITS,
  MODES,
  defaultPanel,
  followUpQuestion,
  getModel,
  id as makeId,
  modelTierFor,
  runAsk,
  tierAllowsCustomPanel,
  tierAllowsImages,
  tierAllowsMode,
  type AskRequest,
  type Mode,
  type ModelId,
  type PanelAnswer,
  type Tier,
  type Verdict,
} from "@consense/core";
import { COOKIE, consumeCredits, ensureUser, getUserId, isSignedIn } from "@/lib/session";
import { createRun, getRun, logEvent, saveResult } from "@/lib/repo";
import { calibrationCurve } from "@/lib/calibration";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";
import { consumeAnonIpCredits } from "@/lib/anonQuota";
import { fetchImages } from "@/lib/images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/ask — fans the question out to the panel and streams the live
 * convening state + final verdict back as Server-Sent Events. Consumed by both
 * the web UI and the mobile app via @consense/core's streamAsk client.
 */
export async function POST(req: Request): Promise<Response> {
  let body: AskRequest;
  try {
    body = (await req.json()) as AskRequest;
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  const question = (body.question ?? "").trim();
  const mode = body.mode;
  if (!question) return Response.json({ error: "question is required" }, { status: 400 });
  if (!MODES.includes(mode)) return Response.json({ error: "invalid mode" }, { status: 400 });

  // Defense-in-depth under the per-session credit system: credits reset for
  // free by clearing cookies, this doesn't. No-ops if Upstash isn't configured.
  const rate = await checkRateLimit(clientIp(req));
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many requests, slow down a little.", code: "rate_limited" },
      { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds ?? 60) } }
    );
  }

  // A signed-in Clerk user resolves directly. Otherwise: a brand-new visitor's
  // anonymous cookie was only just set on middleware's *response* and isn't
  // visible via cookies() within this same request, so we mint it here too —
  // sign-in is optional, everyone gets a working session either way.
  let userId = await getUserId();
  let setCookie: string | undefined;
  if (!userId) {
    userId = `u_${crypto.randomUUID()}`;
    setCookie = `${COOKIE}=${userId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 365}`;
  }

  // Gate modes by subscription tier (VISION.md §7).
  const user = await ensureUser(userId);
  if (!tierAllowsMode(user.tier as Tier, mode as Mode)) {
    return Response.json(
      {
        error: `${mode} mode is a Pro feature. Upgrade to unlock Debate, Judge, and Advisory Board.`,
        code: "tier_locked",
      },
      { status: 402 }
    );
  }

  // Attaching images is a Pro feature. Silently drop rather than reject when
  // a Free user's request somehow carries them (e.g. a stale client) — the
  // upload route itself is the real gate (it won't issue Free users a token
  // to begin with), this is just defense-in-depth against a crafted request.
  const imageUrls = tierAllowsImages(user.tier as Tier)
    ? (body.imageUrls ?? []).slice(0, MAX_IMAGES_PER_QUESTION)
    : [];

  // Panel selection: a custom (non-default) panel is a Pro feature. Validate
  // any provided ids against the registry so only real models get through, and
  // fall back to the tier's default panel otherwise — the full frontier panel
  // for Pro, a faster/cheaper lite panel for Free (same 4-independent-models
  // mechanism, lower cost per verdict; see models.ts).
  const requested = (body.modelIds ?? []).filter((id): id is ModelId => Boolean(getModel(id)));
  const isCustom = requested.length >= 2;
  const modelIds =
    isCustom && tierAllowsCustomPanel(user.tier as Tier)
      ? requested
      : defaultPanel(modelTierFor(user.tier as Tier));

  // A follow-up: fold the parent's question + verdict into the prompt sent to
  // the panel, but keep the stored `question` as just the follow-up text so
  // history/share views stay readable. Only thread through a parent that's
  // actually this user's and actually finished — anything else, ask fresh
  // rather than failing the request over a stale or spoofed id.
  let askQuestion = question;
  let parentRunId: string | undefined;
  if (body.parentRunId) {
    const parent = await getRun(body.parentRunId);
    if (parent && parent.userId === userId && parent.verdict) {
      askQuestion = followUpQuestion(parent.question, parent.verdict.recommendation, question);
      parentRunId = parent.id;
    }
  }

  const cost = MODE_CREDITS[mode as Mode];

  // The per-cookie grant above resets for free by opening an incognito window
  // (fresh cookie, fresh row) — this is the actual backstop, capping free-tier
  // usage per IP regardless of how many anonymous sessions someone burns
  // through. Only applies to anonymous, free-tier traffic: a real signed-in
  // account can't be reset this way, and a paying user has already proven a
  // distinct identity through Stripe/RevenueCat.
  if (user.tier === "free" && !(await isSignedIn())) {
    if (!(await consumeAnonIpCredits(clientIp(req), cost))) {
      return Response.json(
        {
          error: "This network has hit its free-tier limit for the month. Sign in or upgrade to keep going.",
          code: "ip_limited",
        },
        { status: 429 }
      );
    }
  }

  if (!(await consumeCredits(userId, cost))) {
    return Response.json(
      { error: "Out of credits for today. Upgrade to Pro for more.", code: "no_credits" },
      { status: 429 }
    );
  }

  const runId = makeId();
  await createRun({ id: runId, userId, question, mode, modelIds, parentRunId, imageUrls });
  logEvent({
    id: makeId("ev"),
    userId,
    name: "ask_submitted",
    meta: { mode, tier: user.tier, followUp: Boolean(parentRunId), images: imageUrls.length },
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (e: unknown) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));

      (async () => {
        const answers = new Map<string, PanelAnswer>();
        let verdict: Verdict | undefined;
        try {
          const [calibration, images] = await Promise.all([
            calibrationCurve(),
            imageUrls.length ? fetchImages(imageUrls) : Promise.resolve([]),
          ]);
          for await (const ev of runAsk(
            { question: askQuestion, mode, modelIds },
            { runId, calibration, images }
          )) {
            if (ev.type === "model_done") answers.set(ev.answer.modelId, ev.answer);
            if (ev.type === "verdict") verdict = ev.verdict;
            send(ev);
          }
          await saveResult(runId, { status: "complete", answers: [...answers.values()], verdict });
        } catch (err) {
          send({ type: "error", message: err instanceof Error ? err.message : String(err) });
          await saveResult(runId, { status: "error", answers: [...answers.values()] });
        } finally {
          controller.close();
        }
      })();
    },
  });

  const headers: Record<string, string> = {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
  };
  if (setCookie) headers["set-cookie"] = setCookie;
  return new Response(stream, { headers });
}
