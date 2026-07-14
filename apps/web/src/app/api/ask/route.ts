import {
  MODE_CREDITS,
  MODES,
  defaultPanel,
  id as makeId,
  runAsk,
  tierAllowsMode,
  type AskRequest,
  type Mode,
  type PanelAnswer,
  type Tier,
  type Verdict,
} from "@consensus/core";
import { clerkConfigured, COOKIE, consumeCredits, ensureUser, getUserId } from "@/lib/session";
import { createRun, saveResult } from "@/lib/repo";
import { calibrationCurve } from "@/lib/calibration";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/ask — fans the question out to the panel and streams the live
 * convening state + final verdict back as Server-Sent Events. Consumed by both
 * the web UI and the mobile app via @consensus/core's streamAsk client.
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

  const modelIds = body.modelIds?.length ? body.modelIds : defaultPanel();

  // Defense-in-depth under the per-session credit system: credits reset for
  // free by clearing cookies, this doesn't. No-ops if Upstash isn't configured.
  const rate = await checkRateLimit(clientIp(req));
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many requests — slow down a little.", code: "rate_limited" },
      { status: 429, headers: { "retry-after": String(rate.retryAfterSeconds ?? 60) } }
    );
  }

  // With Clerk configured, clerkMiddleware() already authenticated this
  // request (via session cookie on web or Bearer token on mobile) before it
  // reached us, so getUserId() resolves directly. Without Clerk, a brand-new
  // visitor's cookie was only just set on the *response* by middleware and
  // isn't visible via cookies() within this same request — so we mint it here
  // too, same as before Clerk existed.
  let userId = await getUserId();
  let setCookie: string | undefined;
  if (!userId && !clerkConfigured()) {
    userId = `u_${crypto.randomUUID()}`;
    setCookie = `${COOKIE}=${userId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 365}`;
  }
  if (!userId) return Response.json({ error: "no session" }, { status: 401 });

  // Gate modes by subscription tier (VISION.md §7).
  const user = await ensureUser(userId);
  if (!tierAllowsMode(user.tier as Tier, mode as Mode)) {
    return Response.json(
      {
        error: `${mode} mode is a Pro feature. Upgrade to unlock Debate, Judge, and Board.`,
        code: "tier_locked",
      },
      { status: 402 }
    );
  }

  const cost = MODE_CREDITS[mode as Mode];
  if (!(await consumeCredits(userId, cost))) {
    return Response.json(
      { error: "Out of credits for today. Upgrade to Pro for more.", code: "no_credits" },
      { status: 429 }
    );
  }

  const runId = makeId();
  await createRun({ id: runId, userId, question, mode, modelIds });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (e: unknown) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));

      (async () => {
        const answers = new Map<string, PanelAnswer>();
        let verdict: Verdict | undefined;
        try {
          const calibration = await calibrationCurve();
          for await (const ev of runAsk({ question, mode, modelIds }, { runId, calibration })) {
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
