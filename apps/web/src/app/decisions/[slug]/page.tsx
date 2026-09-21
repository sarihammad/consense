import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DECISIONS, getDecision } from "@/lib/decisions";
import { SITE_URL, jsonLd } from "@/lib/seo";
import { BackLink } from "@/components/BackLink";
import { NewsletterSignup } from "@/components/NewsletterSignup";

export function generateStaticParams() {
  return DECISIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const d = getDecision(slug);
  if (!d) return {};
  return {
    title: d.metaTitle,
    description: d.description,
    alternates: { canonical: `/decisions/${d.slug}` },
    openGraph: { title: d.metaTitle, description: d.description, type: "article" },
  };
}

export default async function DecisionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDecision(slug);
  if (!d) notFound();

  const ask = `/?q=${encodeURIComponent(d.question)}`;
  const others = DECISIONS.filter((x) => x.slug !== d.slug).slice(0, 4);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: d.metaTitle,
        description: d.description,
        mainEntityOfPage: `${SITE_URL}/decisions/${d.slug}`,
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Consense", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Decision guides", item: `${SITE_URL}/decisions` },
          { "@type": "ListItem", position: 3, name: d.metaTitle },
        ],
      },
    ],
  };

  return (
    <article className="pt-6 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <BackLink href="/decisions" label="Decision guides" />
      <h1 className="text-3xl font-semibold tracking-tight">{d.question}</h1>
      <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
        {d.intro}
      </p>

      <Link href={ask} className="btn-primary mt-6">
        Ask the AI panel this question →
      </Link>
      <p className="mt-2 text-xs text-slate-500">Free to try. GPT, Claude, Gemini and DeepSeek answer independently.</p>

      <h2 className="mt-12 text-xl font-semibold">What actually decides it</h2>
      <ul className="mt-4 space-y-4">
        {d.factors.map((f) => (
          <li key={f.title} className="card p-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{f.title}</h3>
            <p className="mt-1 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">{f.body}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-xl font-semibold">What would change the answer</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-slate-600 dark:text-slate-400">
        {d.changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <div className="card mt-12 p-6 text-center">
        <h2 className="text-lg font-semibold">Get a verdict on your situation</h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-slate-600 dark:text-slate-400">
          Generic advice only goes so far. Add your numbers and see where four leading AI models agree, where they split, and what could change the answer.
        </p>
        <Link href={ask} className="btn-primary mt-4">
          Ask Consense →
        </Link>
      </div>

      <NewsletterSignup className="mt-10" />

      <h2 className="mt-12 text-sm font-semibold uppercase tracking-wider text-slate-500">More decision guides</h2>
      <ul className="mt-3 space-y-1.5 text-[14px]">
        {others.map((o) => (
          <li key={o.slug}>
            <Link href={`/decisions/${o.slug}`} className="text-brand-text dark:text-brand-soft hover:underline">
              {o.question}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
