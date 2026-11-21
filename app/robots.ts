import type { MetadataRoute } from "next";
import { discoverabilityUserAgents, disallowForCrawlers } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallow = disallowForCrawlers();

  return {
    rules: discoverabilityUserAgents.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow,
    })),
    sitemap: `${siteUrl}/sitemap.xml`,
    host: new URL(siteUrl).host,
  };
}