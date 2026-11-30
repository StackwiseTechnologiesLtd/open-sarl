import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { hreflangAlternates, localeCanonical, openGraphLocale, openGraphImages } from "@/lib/seo";

export function createPageMetadata({
  locale,
  pathSuffix = "",
  title,
  description,
  type = "website",
}: {
  locale: Locale;
  pathSuffix?: string;
  title: string;
  description?: string;
  type?: "website" | "article";
}): Metadata {
  const canonical = localeCanonical(locale, pathSuffix);

  return {
    title,
    ...(description ? { description } : {}),
    alternates: {
      canonical,
      languages: hreflangAlternates(pathSuffix),
    },
    openGraph: {
      type,
      url: canonical,
      title,
      ...(description ? { description } : {}),
      locale: openGraphLocale[locale],
      alternateLocale: [locale === "fr" ? openGraphLocale.en : openGraphLocale.fr],
      siteName: "OPEN SARL",
      images: [...openGraphImages],
    },
    twitter: {
      card: "summary_large_image",
      title,
      ...(description ? { description } : {}),
      images: openGraphImages.map((image) => image.url),
    },
  };
}