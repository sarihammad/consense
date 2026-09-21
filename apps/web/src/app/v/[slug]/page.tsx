import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getRunBySlug } from "@/lib/repo";
import { BackLink } from "@/components/BackLink";
import { VerdictCard } from "@/components/VerdictCard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const run = await getRunBySlug(slug);
  if (!run) return { title: "Verdict not found · Consense" };
  return {
    title: `${run.question} · Consense`,
    description: run.verdict?.recommendation ?? "A Consense verdict.",
  };
}

/** Public, read-only verdict permalink — the sharing growth loop (VISION.md §1). */
export default async function SharePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const run = await getRunBySlug(slug);
  if (!run || !run.verdict) notFound();

  return (
    <div className="pt-6">
      <BackLink href="/" label="Consense" />
      <div className="mb-4">
        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
          Consense verdict · {run.mode}
        </div>
        <h1 className="mt-1 text-lg font-medium text-slate-800 dark:text-slate-200">{run.question}</h1>
      </div>

      <VerdictCard verdict={run.verdict} answers={run.answers} order={run.modelIds} />

      <div className="mt-8 text-center">
        <Link href="/" className="btn-primary">
          Ask your own question
        </Link>
      </div>
    </div>
  );
}
