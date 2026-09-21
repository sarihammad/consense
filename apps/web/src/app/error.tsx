"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center pt-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-2xl text-rose-600 dark:text-rose-400">
        ⚠
      </div>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Something broke</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
        An unexpected error occurred. Try again, or head back and start fresh.
      </p>
      <div className="mt-6 flex gap-2">
        <button className="btn-primary" onClick={() => reset()}>
          Try again
        </button>
        <a href="/" className="btn-ghost">
          Go home
        </a>
      </div>
    </div>
  );
}
