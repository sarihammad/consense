"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { tierAllowsExport, type Mode, type ModelId, type Tier } from "@consense/core";
import { useConsense } from "@/lib/useConsense";
import { track } from "@/lib/track";
import { ModeSelector } from "@/components/ModeSelector";
import { MODE_META } from "@/lib/modeMeta";
import { ImageAttach } from "@/components/ImageAttach";
import { PanelPicker } from "@/components/PanelPicker";
import { PanelStatus } from "@/components/PanelStatus";
import { VerdictCard } from "@/components/VerdictCard";
import {
  FAQSection,
  FinalCTA,
  HowItWorks,
  ModelStrip,
  ModesExplainer,
  NewsletterSection,
  PricingPreview,
  TrustSection,
  UseCases,
  VerdictShowcase,
  WhyNotOneAI,
} from "@/components/Landing";

const EXAMPLES = [
  "Should I take the startup job or stay at my stable company?",
  "Is now a good time to buy a house if I plan to move in 4 years?",
  "Should we hire this candidate, or keep looking?",
  "Should we rewrite our backend in Rust or stay on Node?",
];

/** One earlier step in the current follow-up thread — enough to link back to
 *  its full permalink without re-rendering a whole VerdictCard inline. */
interface ThreadEntry {
  runId?: string;
  question: string;
  recommendation: string;
}

export default function Home() {
  const { state, ask, reset } = useConsense();
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("consensus");
  const [tier, setTier] = useState<Tier>("free");
  const [signedIn, setSignedIn] = useState(false);
  const [panel, setPanel] = useState<ModelId[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [thread, setThread] = useState<ThreadEntry[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    track("session_started");
    // Deep links from decision pages / social posts: /?q=Should+I+...
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuestion(q.slice(0, 1000));
    const loadMe = () =>
      fetch("/api/me")
        .then((r) => r.json())
        .then((d) => {
          setTier(d.tier);
          setSignedIn(Boolean(d.signedIn));
        })
        .catch(() => {});
    loadMe();
    window.addEventListener("consense:refresh", loadMe);
    return () => window.removeEventListener("consense:refresh", loadMe);
  }, []);

  const busy = state.status === "running" || state.status === "synthesizing";
  const showResult = state.status === "complete" && state.verdict;
  const idle = state.status === "idle";

  const submit = (q = question, m = mode) => {
    const trimmed = q.trim();
    if (!trimmed || busy) return;
    setQuestion(trimmed);
    // Only send a custom panel when one is actually chosen; the server ignores
    // it anyway for the free tier and falls back to the default panel.
    ask(trimmed, m, panel.length ? panel : undefined, undefined, imageUrls);
  };

  // Populate the prompt from a landing-page example without asking on the
  // visitor's behalf — clicking around examples shouldn't spend a credit.
  const populate = (q: string) => {
    setQuestion(q);
    document.getElementById("ask")?.scrollIntoView({ behavior: "smooth", block: "center" });
    textareaRef.current?.focus();
  };

  const answers = state.order
    .map((id) => state.answers[id])
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const upgradeError =
    state.errorCode === "tier_locked" ||
    state.errorCode === "no_credits" ||
    state.errorCode === "ip_limited";

  return (
    <div className="pt-6">
      {idle && !signedIn && (
        <div className="mb-8 animate-fade-up text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-text dark:text-brand-soft">
            Multi-model decision intelligence
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-[2.75rem]">
            Big decisions deserve
            <br className="sm:hidden" />{" "}
            <span className="bg-gradient-to-r from-brand-deep via-indigo-700 dark:via-indigo-300 to-sky-700 dark:to-sky-300 bg-clip-text text-transparent">
              more than one AI.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            Ask once. Multiple frontier AI models reason independently. Consense compares their
            conclusions and gives you one clear recommendation — including where they agree,
            where they disagree, and what could change the answer.
          </p>
        </div>
      )}

      {/* Signed-in idle state stays deliberately minimal, ChatGPT-style — the
          full pitch below is for visitors who still need convincing. */}
      {idle && signedIn && (
        <div className="mb-8 animate-fade-up pt-[12vh] text-center">
          <h1 className="text-2xl font-medium tracking-tight text-slate-800 dark:text-slate-200">
            What are you deciding?
          </h1>
        </div>
      )}

      {(idle || busy) && (
        <div
          id="ask"
          className="scroll-mt-20 animate-fade-up rounded-2xl border border-ink-line bg-ink-soft/80 p-4 shadow-card backdrop-blur-sm transition-shadow focus-within:shadow-glow sm:p-5"
        >
          <textarea
            ref={textareaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
            }}
            disabled={busy}
            rows={3}
            placeholder="What would you like help deciding?"
            className="w-full resize-none bg-transparent text-lg leading-relaxed outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 disabled:opacity-60"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <ModeSelector value={mode} onChange={setMode} disabled={busy} tier={tier} />
              <PanelPicker value={panel} onChange={setPanel} tier={tier} disabled={busy} />
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-slate-400 dark:text-slate-600 sm:block">⌘↵ to ask</span>
              <button
                className={`btn-primary ${question.trim() ? "shadow-glow" : ""}`}
                onClick={() => submit()}
                disabled={busy || !question.trim()}
              >
                {busy ? "Asking…" : "Ask the panel"}
              </button>
            </div>
          </div>
          <div className="mt-3 border-t border-ink-line pt-3">
            <ImageAttach onChange={setImageUrls} tier={tier} disabled={busy} />
          </div>
        </div>
      )}

      {idle && !signedIn && (
        <p className="mt-5 text-center text-[13px] font-medium text-slate-500 dark:text-slate-500">
          One question. Multiple AIs. One clear verdict.
        </p>
      )}

      {idle && !signedIn && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => {
                track("example_clicked", { example: ex });
                submit(ex, mode);
              }}
              className="chip border-ink-line text-slate-600 dark:text-slate-400 transition-colors hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-800 dark:hover:text-slate-200"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {idle && !signedIn && (
        <>
          <VerdictShowcase />
          <ModelStrip />
          <HowItWorks />
          <WhyNotOneAI />
          <UseCases onPick={populate} />
          <TrustSection />
          <PricingPreview />
          <ModesExplainer />
          <FAQSection />
          <NewsletterSection />
          <FinalCTA onAsk={() => populate(question)} />
        </>
      )}

      {!idle && thread.length > 0 && (
        <details className="mt-6 rounded-xl border border-ink-line bg-ink-raised/30">
          <summary className="cursor-pointer select-none px-4 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-500 transition-colors hover:text-slate-700 dark:hover:text-slate-300">
            {thread.length} earlier in this thread
          </summary>
          <ul className="space-y-1 px-2 pb-2">
            {thread.map((t, i) => (
              <li key={t.runId ?? i}>
                {t.runId ? (
                  <Link
                    href={`/r/${t.runId}`}
                    className="flex items-baseline gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-ink-raised"
                  >
                    <span className="max-w-[45%] shrink-0 truncate text-slate-700 dark:text-slate-300">{t.question}</span>
                    <span className="min-w-0 truncate text-slate-400 dark:text-slate-600">→ {t.recommendation}</span>
                  </Link>
                ) : (
                  <span className="block px-2.5 py-2 text-xs text-slate-500 dark:text-slate-500">{t.question}</span>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      {!idle && (
        <div className="mb-4 mt-6 flex items-start gap-3">
          <div className="flex-1">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
              Question · {MODE_META[mode].label}
              {imageUrls.length > 0 && ` · ${imageUrls.length} image${imageUrls.length === 1 ? "" : "s"} attached`}
            </div>
            <p className="mt-1 text-lg font-medium text-slate-800 dark:text-slate-200">{question}</p>
          </div>
          {(showResult || state.status === "error") && (
            <button
              className="btn-ghost shrink-0"
              onClick={() => {
                reset();
                setQuestion("");
                setImageUrls([]);
                setThread([]);
              }}
            >
              New question
            </button>
          )}
        </div>
      )}

      {busy && <PanelStatus state={state} />}

      {state.status === "error" && (
        <div className="card animate-fade-up border-rose-500/30 bg-rose-500/5 p-5">
          <p className="text-sm text-rose-700 dark:text-rose-300">{state.error || "Something went wrong."}</p>
          {upgradeError && (
            <Link href="/pricing" className="btn-primary mt-3">
              See plans →
            </Link>
          )}
        </div>
      )}

      {showResult && state.verdict && (
        <VerdictCard
          verdict={state.verdict}
          answers={answers}
          order={state.order}
          runId={state.runId}
          owned
          onRerun={(m) => submit(question, m)}
          onFollowUp={(q) => {
            const parentRunId = state.runId;
            if (state.verdict) {
              setThread((t) => [
                ...t,
                { runId: parentRunId, question, recommendation: state.verdict!.recommendation },
              ]);
            }
            setQuestion(q);
            // Follow-ups can't attach new images (no ImageAttach in the
            // follow-up box), so carry forward whatever was on the run being
            // followed up on — otherwise the panel silently loses the thing
            // the follow-up is actually about.
            ask(q, mode, panel.length ? panel : undefined, parentRunId, imageUrls);
          }}
          question={question}
          mode={mode}
          canExport={tierAllowsExport(tier)}
        />
      )}
    </div>
  );
}
