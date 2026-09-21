import Link from "next/link";

/** A small "go back" affordance for pages reached a level deep (history's
 *  permalinks, a shared verdict, legal pages) where the header wordmark
 *  alone isn't an obvious enough way back. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-500 transition-colors hover:text-slate-700 dark:hover:text-slate-300"
    >
      ← {label}
    </Link>
  );
}
