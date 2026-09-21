import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tierAllowsExport, type Tier } from "@consense/core";
import { getRun } from "@/lib/repo";
import { ensureUser, getUserId } from "@/lib/session";
import { BackLink } from "@/components/BackLink";
import { VerdictCard } from "@/components/VerdictCard";
import { MODE_META } from "@/lib/modeMeta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Verdict · Consense" };

/**
 * A private, owner-only view of any past run — including ones never shared
 * publicly. History links here (see app/history/page.tsx); the public,
 * no-auth-required equivalent is app/v/[slug] for shared verdicts.
 */
export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [run, userId] = await Promise.all([getRun(id), getUserId()]);

  if (!run || !run.verdict || run.userId !== userId) notFound();

  const user = await ensureUser(userId);

  return (
    <div className="pt-6">
      <BackLink href="/history" label="History" />
      <div className="mb-4">
        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-600">
          {MODE_META[run.mode].label} · {new Date(run.createdAt).toLocaleString()}
        </div>
        <h1 className="mt-1 text-lg font-medium text-slate-800 dark:text-slate-200">{run.question}</h1>
      </div>

      <VerdictCard
        verdict={run.verdict}
        answers={run.answers}
        order={run.modelIds}
        runId={run.id}
        owned
        question={run.question}
        mode={run.mode}
        canExport={tierAllowsExport(user.tier as Tier)}
      />
    </div>
  );
}
