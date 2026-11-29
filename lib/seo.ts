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

const marketingRoutes = [
  "",
  "/about",
  "/contact",
  "/portfolio",
  "/brochure",
  "/confidentialite",
  "/mentions-legales",
] as const;

export function marketingSitemapUrls(): string[] {
  const urls: string[] = [];
  for (const locale of locales) {
    for (const route of marketingRoutes) {
      urls.push(`${siteUrl}/${locale}${route}`);
    }
    for (const pole of poleSlugs) {
      urls.push(`${siteUrl}/${locale}/poles/${pole}`);
    }
    for (const item of catalogInsights()) {
      urls.push(`${siteUrl}/${locale}/insights/${item.slug}`);
    }
    for (const item of catalogExperiences()) {
      urls.push(`${siteUrl}/${locale}/references/${item.slug}`);
    }
  }
  return urls;
}

export function localeCanonical(locale: Locale, pathSuffix = "") {
  const suffix = pathSuffix.startsWith("/") ? pathSuffix : pathSuffix ? `/${pathSuffix}` : "";
  return `${siteUrl}/${locale}${suffix}`;
}

export const openGraphLocale: Record<Locale, string> = {
  fr: "fr_FR",
  en: "en_US",
};