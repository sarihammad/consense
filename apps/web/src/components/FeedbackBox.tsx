"use client";

import { useState } from "react";

/**
 * Footer feedback/testimonial box — collapsed to a single link until
 * clicked, so it doesn't compete with the footer's actual navigation.
 * Submissions land in the `feedback` DB table (see db/schema.ts); this is
 * also how genuine testimonial quotes get collected, since the homepage
 * deliberately shipped without fabricated ones.
 */
export function FeedbackBox() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async () => {
    if (!message.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: message.trim(), email: email.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      setStatus("sent");
      setMessage("");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="hover:text-slate-700 dark:hover:text-slate-300 hover:underline">
        Feedback
      </button>
    );
  }

  if (status === "sent") {
    return <p className="text-[11px] text-slate-500 dark:text-slate-500">Thanks, this actually gets read.</p>;
  }

  return (
    <div className="mt-2 w-full max-w-xs rounded-xl border border-ink-line bg-ink-raised/40 p-3 text-left">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="What's working, what's not, or just say hi."
        className="w-full resize-none rounded-lg border border-ink-line bg-transparent p-2 text-xs text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        placeholder="Email (optional, if you want a reply)"
        className="mt-2 w-full rounded-lg border border-ink-line bg-transparent p-2 text-xs text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-[11px] text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!message.trim() || status === "sending"}
          className="btn-primary px-3 py-1.5 text-xs"
        >
          {status === "sending" ? "Sending…" : "Send"}
        </button>
      </div>
      {status === "error" && (
        <p className="mt-2 text-[11px] text-rose-600 dark:text-rose-400">Something went wrong, try again.</p>
      )}
    </div>
  );
}
