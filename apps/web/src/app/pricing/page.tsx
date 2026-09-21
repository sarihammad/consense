"use client";

import { useEffect, useState } from "react";
import { MODES, TIERS, tierAllowsCustomPanel, tierAllowsExport, type Tier } from "@consense/core";
import { BackLink } from "@/components/BackLink";
import { MODE_META } from "@/lib/modeMeta";

const ORDER: Tier[] = ["free", "pro"];

type Row = { label: string; free: React.ReactNode; pro: React.ReactNode };

const CHECK = <span className="text-brand-text dark:text-brand-soft">✓</span>;
const DASH = <span className="text-slate-300 dark:text-slate-700">—</span>;

const ROWS: Row[] = [
  {
    label: "Verdicts / month",
    free: `${TIERS.free.monthlyCredits} / month`,
    pro: "Unlimited (fair use)",
  },
  {
    label: "Model panel",
    free: "Fast 4-model lite panel",
    pro: "Full frontier panel: GPT-5.1, Claude Opus 4.8, Gemini 3 Pro, DeepSeek V4 Pro",
  },
  {
    label: "Modes",
    free: MODES.filter((m) => TIERS.free.modes.includes(m))
      .map((m) => MODE_META[m].label)
      .join(", "),
    pro: MODES.map((m) => MODE_META[m].label).join(", "),
  },
  {
    label: "Custom panel picker",
    free: tierAllowsCustomPanel("free") ? CHECK : DASH,
    pro: tierAllowsCustomPanel("pro") ? CHECK : DASH,
  },
  {
    label: "Export as Markdown",
    free: tierAllowsExport("free") ? CHECK : DASH,
    pro: tierAllowsExport("pro") ? CHECK : DASH,
  },
  { label: "History", free: "7-day", pro: "Unlimited" },
  { label: "Shareable verdicts", free: CHECK, pro: CHECK },
];

function ComparisonTable() {
  return (
    <div className="mx-auto mt-14 max-w-2xl">
      <h2 className="mb-4 text-center text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
        Compare plans
      </h2>
      <div className="overflow-x-auto rounded-xl border border-ink-line">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink-line text-left text-slate-600 dark:text-slate-400">
              <th className="p-3 font-medium">Feature</th>
              <th className="p-3 text-center font-medium">Free</th>
              <th className="p-3 text-center font-medium">Pro</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label} className="border-b border-ink-line/60 last:border-0">
                <td className="p-3 text-slate-700 dark:text-slate-300">{row.label}</td>
                <td className="p-3 text-center text-slate-600 dark:text-slate-400">{row.free}</td>
                <td className="p-3 text-center text-slate-800 dark:text-slate-200">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function PricingPage() {
  const [tier, setTier] = useState<Tier>("free");
  const [busy, setBusy] = useState<Tier | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const refresh = () =>
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setTier(d.tier))
      .catch(() => {});

  useEffect(() => {
    refresh();
    if (new URLSearchParams(location.search).get("upgraded")) {
      setNote("You're upgraded! Enjoy every mode. 🎉");
    }
  }, []);

  const choose = async (plan: Tier) => {
    if (plan === "free" || plan === tier) return;
    setBusy(plan);
    setNote(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; // real Stripe Checkout
        return;
      }
      if (data.devMode) {
        // No Stripe configured — simulate the upgrade so the flow is testable.
        await fetch("/api/billing/dev-upgrade", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ tier: plan }),
        });
        await refresh();
        window.dispatchEvent(new Event("consense:refresh"));
        setNote(`Upgraded to ${TIERS[plan].label} (dev mode: no Stripe key set).`);
      }
    } finally {
      setBusy(null);
    }
  };

  const manage = async () => {
    const res = await fetch("/api/billing/portal", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else {
      await fetch("/api/billing/dev-upgrade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tier: "free" }),
      });
      await refresh();
      window.dispatchEvent(new Event("consense:refresh"));
      setNote("Downgraded to Free (dev mode).");
    }
  };

  return (
    <div className="pt-8">
      <BackLink href="/" label="Consense" />
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Simple, honest pricing</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Start free. Upgrade when a good decision is worth more than the price.
        </p>
      </div>

      {note && (
        <div className="mx-auto mb-6 max-w-md rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-center text-sm text-brand-text dark:text-brand-soft">
          {note}
        </div>
      )}

      <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2 stagger">
        {ORDER.map((id) => {
          const t = TIERS[id];
          const current = id === tier;
          const highlight = id === "pro";
          return (
            <div
              key={id}
              className={`card relative flex flex-col p-6 ${
                highlight ? "border-brand/50 shadow-glow" : ""
              }`}
            >
              {highlight && (
                <span className="absolute -top-2.5 left-6 rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  Most popular
                </span>
              )}
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.label}</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">${t.price}</span>
                <span className="text-sm text-slate-500 dark:text-slate-500">/mo</span>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className="mt-0.5 text-brand-text dark:text-brand-soft">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                {current ? (
                  <button
                    className="btn-ghost w-full"
                    onClick={id === "free" ? undefined : manage}
                    disabled={id === "free"}
                  >
                    {id === "free" ? "Current plan" : "Manage billing"}
                  </button>
                ) : (
                  <button
                    className={id === "free" ? "btn-ghost w-full" : "btn-primary w-full"}
                    onClick={() => choose(id)}
                    disabled={busy === id || id === "free"}
                  >
                    {busy === id
                      ? "…"
                      : id === "free"
                        ? "Free forever"
                        : `Upgrade to ${t.label}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ComparisonTable />

      <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-600">
        Subscribing means you agree to our{" "}
        <a href="/terms" className="text-slate-500 dark:text-slate-500 underline hover:text-slate-600 dark:hover:text-slate-400">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="text-slate-500 dark:text-slate-500 underline hover:text-slate-600 dark:hover:text-slate-400">
          Privacy Policy
        </a>
        .
      </p>
      <p className="mt-1 text-center text-xs text-slate-400 dark:text-slate-600">
        Subscribed from the iOS or Android app instead? That's billed through the App
        Store / Play Store; manage it from your device's subscription settings, not
        here. Both grant the same tier on whichever platform you're using.
      </p>
    </div>
  );
}
