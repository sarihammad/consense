/** Shared between the homepage teaser section and the footer. */
export function ComingSoonChips({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <span className="chip cursor-default border-ink-line text-slate-500 dark:text-slate-500">
        iPhone <span className="ml-1 text-slate-400 dark:text-slate-600">(coming soon)</span>
      </span>
      <span className="chip cursor-default border-ink-line text-slate-500 dark:text-slate-500">
        Android <span className="ml-1 text-slate-400 dark:text-slate-600">(coming soon)</span>
      </span>
    </div>
  );
}
