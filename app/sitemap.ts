import type { MetadataRoute } from "next";
import { marketingSitemapUrls } from "@/lib/seo";
import { projectReferenceCatalog } from "@/lib/project-references";

export default function sitemap(): MetadataRoute.Sitemap {
  const builtAt = projectReferenceCatalog.builtAt;
  const lastModified = builtAt ? new Date(builtAt) : new Date();

  return marketingSitemapUrls().map((url) => {
    const isHome = /\/(fr|en)$/.test(url);
    const isInsight = url.includes("/insights/");
    const isReference = url.includes("/references/");
    return {
      url,
      lastModified,
      changeFrequency: isHome ? "weekly" : isInsight || isReference ? "monthly" : "monthly",
      priority: isHome ? 1 : isReference ? 0.75 : isInsight ? 0.65 : 0.7,
    };
  });
}