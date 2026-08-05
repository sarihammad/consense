import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/url";

/**
 * Just the static marketing surface. Shared verdicts (/v/[slug]) are public
 * and linkable but user-generated and unbounded in number — worth indexing
 * eventually via a paginated dynamic sitemap, not a hardcoded list here.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
