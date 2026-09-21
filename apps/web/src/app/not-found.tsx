import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center pt-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-soft to-brand-deep text-2xl font-bold text-white shadow-glow">
        ?
      </div>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Nothing here</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
        This verdict doesn&apos;t exist, isn&apos;t public, or the link is off. It happens.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Ask a new question
      </Link>
    </div>
  );
}
