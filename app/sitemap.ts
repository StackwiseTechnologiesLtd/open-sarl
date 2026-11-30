import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import {
  absoluteHreflangAlternates,
  experienceSitemapEntries,
  insightSitemapEntries,
  marketingSitemapEntries,
  normalizePathSuffix,
  poleSitemapEntries,
} from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { projectReferenceCatalog } from "@/lib/project-references";

export default function sitemap(): MetadataRoute.Sitemap {
  const builtAt = projectReferenceCatalog.builtAt;
  const lastModified = builtAt ? new Date(builtAt) : new Date();

  const groups = [
    ...marketingSitemapEntries(),
    ...poleSitemapEntries(),
    ...insightSitemapEntries(),
    ...experienceSitemapEntries(),
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const group of groups) {
    const pathSuffix = normalizePathSuffix(group.pathSuffix);
    const languages = absoluteHreflangAlternates(group.pathSuffix);
    for (const locale of locales) {
      entries.push({
        url: `${siteUrl}/${locale}${pathSuffix}`,
        lastModified,
        changeFrequency: group.changeFrequency,
        priority: group.priority,
        alternates: { languages },
      });
    }
  }

  return entries;
}