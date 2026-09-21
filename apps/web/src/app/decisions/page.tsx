import Link from "next/link";
import type { Metadata } from "next";
import { DECISIONS } from "@/lib/decisions";
import { BackLink } from "@/components/BackLink";

export const metadata: Metadata = {
  title: "Decision Guides: Frameworks for Big Choices",
  description:
    "Practical frameworks for career, money, hiring and tech decisions, each with an independent multi-AI verdict on your specific situation.",
  alternates: { canonical: "/decisions" },
};

export default function DecisionsIndex() {
  return (
    <div className="pt-6 pb-10">
      <BackLink href="/" label="Consense" />
      <h1 className="text-3xl font-semibold tracking-tight">Decision guides</h1>
      <p className="mt-3 max-w-prose text-[15px] text-slate-600 dark:text-slate-400">
        What actually decides common big choices, and a one-click way to get four AI models&apos;
        independent verdict on yours.
      </p>
      <ul className="mt-8 space-y-3">
        {DECISIONS.map((d) => (
          <li key={d.slug}>
            <Link href={`/decisions/${d.slug}`} className="card block p-4 transition-colors hover:border-slate-400">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{d.question}</div>
              <p className="mt-1 text-[13px] text-slate-600 dark:text-slate-400">{d.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
