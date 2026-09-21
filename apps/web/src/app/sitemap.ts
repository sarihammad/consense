import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { DECISIONS } from "@/lib/decisions";

/**
 * Just the static marketing surface. Shared verdicts (/v/[slug]) are public
 * and linkable but user-generated and unbounded in number — worth indexing
 * eventually via a paginated dynamic sitemap, not a hardcoded list here.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/decisions`, changeFrequency: "weekly", priority: 0.8 },
    ...DECISIONS.map((d) => ({
      url: `${base}/decisions/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
