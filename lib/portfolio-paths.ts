import type { Locale } from "@/lib/i18n";

export function portfolioPath(locale: Locale) {
  return `/${locale}/portfolio`;
}

export function insightPath(locale: Locale, slug: string) {
  return `/${locale}/insights/${slug}`;
}

export function referencePath(locale: Locale, slug: string) {
  return `/${locale}/references/${slug}`;
}