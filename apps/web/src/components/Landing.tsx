import Link from "next/link";
import { MODELS, TIERS, type Mode } from "@consense/core";
import { ComingSoonChips } from "./ComingSoonChips";
import { jsonLd } from "@/lib/seo";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { NewsletterSignup } from "./NewsletterSignup";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-text dark:text-brand-soft">
      {children}
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-20 scroll-mt-20">
      <div className="mb-6 text-center">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{title}</h2>
        {subtitle && (
          <p className="mx-auto mt-2 max-w-lg text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

/** Right under the fold: who's on the panel, and why running four models isn't decoration. */
export function ModelStrip() {
  const frontier = MODELS.filter((m) => m.tier === "standard");
  return (
    <div className="mt-14 text-center">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
        Independent perspectives from
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {frontier.map((m) => (
          <span key={m.id} className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
            {m.label}
          </span>
        ))}
      </div>
      <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-slate-500 dark:text-slate-500">
        Each model reasons independently: no model sees another&apos;s answer before submitting
        its own. Consense compares what they came up with after the fact.
      </p>
      <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-slate-400 dark:text-slate-600">
        This is Pro&apos;s panel. Free uses a faster, lighter lineup from the same four labs.
      </p>
    </div>
  );
}

function Tag({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "sky" | "amber" }) {
  const tones = {
    slate: "border-ink-line text-slate-600 dark:text-slate-400",
    sky: "border-sky-500/30 text-sky-600 dark:text-sky-400",
    amber: "border-amber-500/30 text-amber-600 dark:text-amber-400",
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

/** The real product artifact, rendered statically — this sells harder than copy. */
export function VerdictShowcase() {
  return (
    <Section
      id="demo"
      eyebrow="See the payoff"
      title="One question. One clear verdict."
      subtitle="This is the actual verdict format, not a mockup of the interface but the interface itself."
    >
      <div className="card relative overflow-hidden p-6 sm:p-7">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent"
          aria-hidden
        />
        <div className="mb-4 flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-text dark:text-brand-soft">
            Recommendation
          </span>
          <span className="chip ml-auto border-ink-line text-slate-600 dark:text-slate-400">Should I take the startup offer?</span>
        </div>
        <p className="font-serif text-2xl leading-snug text-slate-950 dark:text-slate-50 sm:text-[1.7rem]">
          Take the startup role, with conditions.
        </p>

        <div className="mt-7 grid gap-6 sm:grid-cols-[1.6fr_1fr]">
          <ConfidenceMeter value={74} />
          <div className="sm:border-l sm:border-ink-line sm:pl-6">
            <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
              Models aligned
            </div>
            <div className="text-3xl font-semibold tabular-nums">75%</div>
            <p className="mt-1 text-[11px] leading-tight text-slate-400 dark:text-slate-600">
              3 of 4 models recommend accepting
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4 border-t border-ink-line pt-5">
          <div>
            <p className="text-[13px] font-medium text-amber-600 dark:text-amber-400">⚠ Where they split</p>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
              Claude weighs runway risk more heavily; GPT and Gemini place greater weight on
              career upside.
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-sky-600 dark:text-sky-400">◐ What would change this answer</p>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
              Less than 12 months of runway, or materially worse equity terms.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Tag>Startup runway</Tag>
            <Tag>Vesting terms</Tag>
            <Tag>Opportunity cost</Tag>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-line pt-5 text-[13px]">
          <span className="text-slate-500 dark:text-slate-500">Not sure a Consensus answer is enough?</span>
          <span className="chip border-ink-line text-slate-600 dark:text-slate-400">Stress-test this verdict →</span>
          <span className="text-slate-500 dark:text-slate-500">
            confidence moved to <span className="font-semibold text-slate-700 dark:text-slate-300">82</span> after
            Debate, once models responded to each other&apos;s reasoning.
          </span>
        </div>
      </div>
      <p className="mt-4 text-center text-[13px] text-slate-500 dark:text-slate-500">
        This is the real verdict format.{" "}
        <a href="#ask" className="text-brand-text dark:text-brand-soft hover:underline">
          Ask your own question ↑
        </a>
      </p>
    </Section>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Ask once",
    body: "Ask the decision exactly as you normally would.",
  },
  {
    n: "02",
    title: "Models reason independently",
    body: "Leading AI models analyze the same question without seeing each other's answers.",
  },
  {
    n: "03",
    title: "Consense finds the signal",
    body: "Consense compares positions, disagreements, risks and assumptions, then produces one auditable verdict.",
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" eyebrow="The mechanism" title="How Consense works">
      <div className="grid gap-6 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.n} className="text-center sm:text-left">
            <div className="font-serif text-3xl text-brand-text dark:text-brand-soft/70">{s.n}</div>
            <h3 className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{s.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{s.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

const COMPARISON: [string, string][] = [
  ["One model's reasoning", "Independent perspectives, compared"],
  ["Blind spots stay hidden", "Disagreement exposed"],
  ["One confident answer", "Confidence that reflects alignment"],
  ["Accept or reject the answer", "Inspect every model's reasoning"],
  ["Uncertainty is implicit", "Shows what could change the verdict"],
];

export function WhyNotOneAI() {
  return (
    <Section eyebrow="The objection" title="Why not just ask one AI?">
      <div className="card overflow-hidden">
        <div className="grid grid-cols-2 border-b border-ink-line text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
          <div className="px-4 py-2.5">One AI</div>
          <div className="border-l border-ink-line px-4 py-2.5 text-brand-text dark:text-brand-soft">Consense</div>
        </div>
        {COMPARISON.map(([one, consense], i) => (
          <div
            key={i}
            className={`grid grid-cols-2 text-[13px] ${i > 0 ? "border-t border-ink-line" : ""}`}
          >
            <div className="px-4 py-3 text-slate-500 dark:text-slate-500">{one}</div>
            <div className="border-l border-ink-line px-4 py-3 text-slate-800 dark:text-slate-200">{consense}</div>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-4 max-w-md text-center text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
        One model can sound certain and still be wrong. Consense makes disagreement visible
        before you act.
      </p>
    </Section>
  );
}

const CATEGORIES: { name: string; examples: string[] }[] = [
  {
    name: "Career",
    examples: [
      "Should I accept this offer?",
      "Should I leave my job to start a company?",
      "MBA, or two more years of work experience?",
    ],
  },
  {
    name: "Business",
    examples: [
      "Should we hire this candidate?",
      "Should we raise prices?",
      "Should we build this feature or kill it?",
    ],
  },
  {
    name: "Technology",
    examples: [
      "Postgres or DynamoDB for this workload?",
      "Should we rewrite this service in Rust?",
      "Build or buy our authentication system?",
    ],
  },
  {
    name: "Money",
    examples: [
      "Pay down my mortgage or invest the extra?",
      "Lease or buy this car?",
      "Is this house worth the trade-offs?",
    ],
  },
  {
    name: "Education",
    examples: ["Master's degree or enter the workforce?", "Which of these two programs fits my goals?"],
  },
  {
    name: "Everyday",
    examples: [
      "Move to Toronto or Vancouver?",
      "Repair this laptop or replace it?",
      "Which of these three options makes the most sense?",
    ],
  },
];

export function UseCases({ onPick }: { onPick: (q: string) => void }) {
  return (
    <Section id="examples" eyebrow="Where it fits" title="Decisions worth a second opinion">
      <div className="grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((c) => (
          <div key={c.name} className="card p-4">
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
              {c.name}
            </h3>
            <div className="space-y-1.5">
              {c.examples.map((ex) => (
                <button
                  key={ex}
                  onClick={() => onPick(ex)}
                  className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] text-slate-700 dark:text-slate-300 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 text-center text-[13px]">
        <Link href="/decisions" className="text-brand-text dark:text-brand-soft hover:underline">
          Browse decision guides →
        </Link>
      </p>
    </Section>
  );
}

const MODES_EXPLAINED: { m: Mode; title: string; blurb: string; note?: string }[] = [
  {
    m: "consensus",
    title: "Consensus",
    blurb: "Get the answer. Models reason independently; Consense identifies the shared conclusion.",
  },
  {
    m: "debate",
    title: "Debate",
    blurb: "Stress-test the answer. Models read and challenge each other's reasoning before producing a revised verdict.",
    note: "Confidence typically shifts once models respond to each other's blind spots.",
  },
  {
    m: "judge",
    title: "Judge",
    blurb: "Find the strongest argument. Answers are evaluated for reasoning quality, assumptions, and rigor.",
  },
  {
    m: "board",
    title: "Advisory Board",
    blurb: "See the decision from different angles. Models take complementary roles to surface opportunities, risks, and trade-offs.",
  },
];

export function ModesExplainer() {
  return (
    <Section
      id="modes"
      eyebrow="Go deeper"
      title="Four ways to analyze a decision"
      subtitle="Consensus is all most decisions need. Go deeper when the stakes justify it."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {MODES_EXPLAINED.map((mode) => (
          <div key={mode.m} className="card p-4">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{mode.title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{mode.blurb}</p>
            {mode.note && <p className="mt-2 text-[12px] leading-relaxed text-slate-400 dark:text-slate-600">{mode.note}</p>}
          </div>
        ))}
      </div>
    </Section>
  );
}

const TRUST_POINTS = [
  {
    title: "Independent reasoning",
    body: "Panelists answer before seeing one another's responses.",
  },
  {
    title: "Disagreement exposed",
    body: "Consense doesn't hide minority opinions just to produce a cleaner answer.",
  },
  {
    title: "Every answer available",
    body: "Expand any model to read its complete reasoning.",
  },
  {
    title: "Uncertainty made explicit",
    body: "See confidence, model alignment, and what information could change the recommendation.",
  },
];

export function TrustSection() {
  return (
    <Section eyebrow="Verify, don't just trust" title="Don't just trust the verdict. Inspect it.">
      <div className="grid gap-4 sm:grid-cols-2">
        {TRUST_POINTS.map((p) => (
          <div key={p.title} className="card p-4">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{p.title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{p.body}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-6 max-w-lg text-center text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
        <span className="font-medium text-slate-700 dark:text-slate-300">Confidence that explains itself. </span>
        Consense weighs how strongly the panel&apos;s reasoning supports the verdict (model
        alignment, consistency, and the type of decision), then checks that against how similar
        past verdicts actually turned out. It isn&apos;t a guarantee of correctness; it&apos;s a
        signal for how cautiously to treat the recommendation.
      </p>
    </Section>
  );
}

export function SharingSection() {
  return (
    <Section eyebrow="Built to discuss" title="Share the reasoning, not just the answer">
      <p className="mx-auto max-w-lg text-center text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
        Every verdict can become a link: the recommendation, the disagreement, the risks, all of
        it. Easier to send a partner, co-founder, or friend than a two-thousand-word chat
        transcript, and easier to actually discuss.
      </p>
    </Section>
  );
}

export function PricingPreview() {
  const free = TIERS.free;
  const pro = TIERS.pro;
  return (
    <Section eyebrow="Simple pricing" title="Try it free. Upgrade when the decision matters.">
      <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
        <div className="card p-5">
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{free.label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">$0</div>
          <ul className="mt-3 space-y-1.5 text-[13px] text-slate-600 dark:text-slate-400">
            {free.features.slice(0, 3).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className="card border-brand/30 bg-brand/[0.03] p-5">
          <div className="text-sm font-semibold text-brand-text dark:text-brand-soft">{pro.label}</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">
            ${pro.price}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-500">/mo</span>
          </div>
          <ul className="mt-3 space-y-1.5 text-[13px] text-slate-600 dark:text-slate-400">
            {pro.features.slice(0, 3).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-5 text-center">
        <Link href="/pricing" className="text-[13px] text-brand-text dark:text-brand-soft hover:underline">
          See full pricing →
        </Link>
      </div>
    </Section>
  );
}

export function MobileAppsTeaser() {
  return (
    <Section eyebrow="On the way" title="Consense for iPhone and Android">
      <p className="mx-auto max-w-md text-center text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
        The same 4-model panel, verdicts, and history, natively. Currently in development.
      </p>
      <div className="mt-5">
        <ComingSoonChips />
      </div>
    </Section>
  );
}

const FAQS: [string, string][] = [
  [
    "Which AI models does Consense use?",
    "Pro runs the full frontier panel: GPT-5.1, Claude Opus 4.8, Gemini 3 Pro, and DeepSeek V4 Pro. Free uses a faster, lighter model from each of the same four labs, so the mechanism (independent reasoning, compared) is identical either way. The panel evolves as better models ship; you're never locked into one vendor's blind spots.",
  ],
  [
    "Why should I trust multiple AIs more than one?",
    "Because they don't share blind spots. When independent models reasoning from the same information converge, that's a stronger signal than any one of them sounding confident. When they don't converge, you find out before you act on it, not after.",
  ],
  [
    "Can I read each model's original answer?",
    "Yes. Every verdict includes each model's full response, expandable in place; Consense's summary never replaces the source material.",
  ],
  [
    "What does the confidence score mean?",
    "How strongly the panel's reasoning supports the recommendation, not a probability that it's objectively correct. It factors in model alignment, consistency, and how verifiable the question is.",
  ],
  [
    "Do the models influence each other?",
    "Not in Consensus mode: each model answers independently, with no visibility into what the others said. Debate mode is the exception: it deliberately shows models each other's reasoning so they can challenge it.",
  ],
  [
    "What's the difference between Consensus, Debate, Judge, and Advisory Board?",
    "Consensus merges independent answers into one verdict. Debate has models challenge each other's reasoning. Judge scores each answer for rigor and picks the strongest. Advisory Board assigns complementary roles so different angles surface. Consensus covers most decisions.",
  ],
  [
    "Is Consense appropriate for medical, legal, or financial decisions?",
    "Consense can help you reason through the trade-offs, but it isn't a substitute for a licensed professional; treat every verdict as a second opinion, not a final one, especially where the stakes are that high.",
  ],
  [
    "What happens to my questions and data?",
    "Your question is sent to whichever models are on the panel to generate their answers, and stored so your history and shared links work. We don't sell your data or share it with advertisers; see the full Privacy Policy for exactly what's collected and why.",
  ],
];

export function FAQSection() {
  return (
    <Section id="faq" eyebrow="Questions" title="Frequently asked">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          }),
        }}
      />
      <div className="space-y-2">
        {FAQS.map(([q, a]) => (
          <details key={q} className="card group p-4 open:bg-ink-raised/30">
            <summary className="cursor-pointer list-none text-sm font-medium text-slate-800 dark:text-slate-200 marker:content-none">
              <span className="flex items-center justify-between gap-3">
                {q}
                <span className="shrink-0 text-slate-400 dark:text-slate-600 transition-transform group-open:rotate-45">
                  +
                </span>
              </span>
            </summary>
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function NewsletterSection() {
  return (
    <section className="mt-20">
      <NewsletterSignup />
    </section>
  );
}

export function FinalCTA({ onAsk }: { onAsk: () => void }) {
  return (
    <section className="mt-20 text-center">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
        What are you deciding?
      </h2>
      <button onClick={onAsk} className="btn-primary mt-4">
        Ask Consense →
      </button>
    </section>
  );
}
