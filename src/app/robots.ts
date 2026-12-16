import { MetadataRoute } from "next";

import { getCanonicalUrl } from "@/lib/site/metadata";

export default function robots(): MetadataRoute.Robots {
  const sitemapUrl = getCanonicalUrl("/sitemap.xml");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dev/"],
    },
    sitemap: sitemapUrl,
  };
}
