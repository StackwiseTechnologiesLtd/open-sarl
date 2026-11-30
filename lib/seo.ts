import { locales, type Locale } from "@/lib/i18n";
import { poleSlugs } from "@/lib/poles";
import { catalogExperiences, catalogInsights } from "@/lib/project-references";
import { siteUrl } from "@/lib/site";

/** Paths under each locale that must not be indexed or crawled by marketing / AI bots. */
export const localeDisallowPrefixes = [
  "/admin/",
  "/branding",
  "/documents/",
] as const;

export const globalDisallowPaths = ["/api/"] as const;

/** User agents commonly used for search and AI discovery — granted the same public allow list. */
export const discoverabilityUserAgents = [
  "*",
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "PerplexityBot",
  "Bytespider",
  "CCBot",
  "cohere-ai",
  "meta-externalagent",
  "FacebookBot",
] as const;

export function disallowForCrawlers(): string[] {
  const localeBlocks = locales.flatMap((locale) =>
    localeDisallowPrefixes.map((suffix) => `/${locale}${suffix}`),
  );
  return [...globalDisallowPaths, ...localeBlocks];
}

export function localeCanonical(locale: Locale, pathSuffix = "") {
  const suffix = pathSuffix.startsWith("/") ? pathSuffix : pathSuffix ? `/${pathSuffix}` : "";
  return `${siteUrl}/${locale}${suffix}`;
}

export const openGraphLocale: Record<Locale, string> = {
  fr: "fr_FR",
  en: "en_US",
};

export const openGraphImages = [
  {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: "OPEN SARL — infrastructure advisory and engineering, Kinshasa",
  },
] as const;

export function normalizePathSuffix(pathSuffix: string) {
  if (!pathSuffix) return "";
  return pathSuffix.startsWith("/") ? pathSuffix : `/${pathSuffix}`;
}

/** Relative hreflang map (requires metadataBase on layout). */
export function hreflangAlternates(pathSuffix: string) {
  const suffix = normalizePathSuffix(pathSuffix);
  return {
    fr: `/fr${suffix}`,
    en: `/en${suffix}`,
    "x-default": `/fr${suffix}`,
  };
}

export function absoluteHreflangAlternates(pathSuffix: string) {
  const suffix = normalizePathSuffix(pathSuffix);
  return {
    fr: `${siteUrl}/fr${suffix}`,
    en: `${siteUrl}/en${suffix}`,
    "x-default": `${siteUrl}/fr${suffix}`,
  };
}

export const marketingPathSuffixes = [
  "",
  "/about",
  "/contact",
  "/portfolio",
  "/brochure",
  "/confidentialite",
  "/mentions-legales",
] as const;

export function marketingSitemapEntries(): {
  pathSuffix: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
}[] {
  return marketingPathSuffixes.map((pathSuffix) => ({
    pathSuffix,
    priority: pathSuffix === "" ? 1 : pathSuffix === "/contact" || pathSuffix === "/portfolio" ? 0.85 : 0.7,
    changeFrequency: pathSuffix === "" ? "weekly" : "monthly",
  }));
}

export function poleSitemapEntries() {
  return poleSlugs.map((pole) => ({
    pathSuffix: `/poles/${pole}`,
    priority: 0.8,
    changeFrequency: "monthly" as const,
  }));
}

export function insightSitemapEntries() {
  return catalogInsights().map((item) => ({
    pathSuffix: `/insights/${item.slug}`,
    priority: 0.65,
    changeFrequency: "monthly" as const,
  }));
}

export function experienceSitemapEntries() {
  return catalogExperiences().map((item) => ({
    pathSuffix: `/references/${item.slug}`,
    priority: 0.75,
    changeFrequency: "monthly" as const,
  }));
}

export function marketingSitemapUrls(): string[] {
  const groups = [
    ...marketingSitemapEntries(),
    ...poleSitemapEntries(),
    ...insightSitemapEntries(),
    ...experienceSitemapEntries(),
  ];
  return locales.flatMap((locale) =>
    groups.map((group) => `${siteUrl}/${locale}${normalizePathSuffix(group.pathSuffix)}`),
  );
}