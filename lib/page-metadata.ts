import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { hreflangAlternates, localeCanonical, openGraphLocale } from "@/lib/seo";
import { resolveShareImages, type OpenGraphImageDescriptor } from "@/lib/opengraph-meta";

export function createPageMetadata({
  locale,
  pathSuffix = "",
  title,
  description,
  type = "website",
  shareImagePath,
  generatedCardPathSuffix,
  openGraphImages: customImages,
}: {
  locale: Locale;
  pathSuffix?: string;
  title: string;
  description?: string;
  type?: "website" | "article";
  /** Public `/images/...` path for article previews; overrides generated OG card. */
  shareImagePath?: string | null;
  /** Insights / references : branded OG card with page title when no `shareImagePath`. */
  generatedCardPathSuffix?: string;
  openGraphImages?: OpenGraphImageDescriptor[];
}): Metadata {
  const canonical = localeCanonical(locale, pathSuffix);
  const images =
    customImages ??
    resolveShareImages({
      locale,
      title,
      shareImagePath,
      generatedCardPathSuffix,
    });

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
      images: images.map((image) => ({
        url: image.url,
        width: image.width,
        height: image.height,
        alt: image.alt,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title,
      ...(description ? { description } : {}),
      images: images.map((image) => image.url),
    },
  };
}