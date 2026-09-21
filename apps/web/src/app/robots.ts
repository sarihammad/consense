import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private/session-scoped pages have nothing useful to index and would
      // otherwise just get crawled as empty/auth-walled shells.
      disallow: ["/api/", "/history", "/r/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
