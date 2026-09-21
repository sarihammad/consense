"use client";

import { useState } from "react";
import { track } from "@/lib/track";

/** One-field email capture for visitors who aren't ready to try the product. */
export function NewsletterSignup({ className = "" }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, company }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      track("newsletter_subscribed");
      setStatus("done");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  };

  return (
    <div className={`card p-6 text-center ${className}`}>
      <h3 className="text-lg font-semibold">One decision breakdown a week</h3>
      <p className="mx-auto mt-1.5 max-w-md text-[14px] text-slate-600 dark:text-slate-400">
        A real decision run through four AI models: where they agreed, where they split, and what
        would change the answer. No spam, unsubscribe anytime.
      </p>
      {status === "done" ? (
        <p className="mt-4 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          You&apos;re in. Thanks for subscribing.
        </p>
      ) : (
        <form onSubmit={submit} className="mx-auto mt-4 flex max-w-sm flex-col gap-2 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            aria-label="Email address"
            className="min-w-0 flex-1 rounded-lg border border-ink-line bg-ink-raised/40 px-3 py-2 text-sm outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-slate-400 dark:focus:border-slate-600"
          />
          {/* Honeypot: hidden from people, tempting to bots. */}
          <input
            type="text"
            name="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
          />
          <button type="submit" className="btn-primary" disabled={status === "sending"}>
            {status === "sending" ? "Joining…" : "Subscribe"}
          </button>
        </form>
      )}
      {status === "error" && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{message}</p>}
    </div>
  );
}
