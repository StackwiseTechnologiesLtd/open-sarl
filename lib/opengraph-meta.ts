import { getDictionary, type Locale } from "@/lib/i18n";
import { localeCanonical } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export type OpenGraphImageDescriptor = {
  url: string;
  width: number;
  height: number;
  alt: string;
};

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

export function absolutePublicAsset(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${normalized}`;
}

/** Branded default card served from `app/[locale]/opengraph-image`. */
export function defaultLocaleOpenGraphImage(locale: Locale): OpenGraphImageDescriptor {
  const dict = getDictionary(locale);
  return {
    url: `${localeCanonical(locale)}/opengraph-image`,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    alt: dict.meta.og.imageAlt,
  };
}

/** Per-entry generated card (insights / references). */
export function entryOpenGraphImage(
  locale: Locale,
  pathSuffix: string,
  alt: string,
): OpenGraphImageDescriptor {
  const suffix = pathSuffix.startsWith("/") ? pathSuffix : `/${pathSuffix}`;
  return {
    url: `${localeCanonical(locale)}${suffix}/opengraph-image`,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    alt,
  };
}

export function resolveShareImages({
  locale,
  title,
  shareImagePath,
  generatedCardPathSuffix,
}: {
  locale: Locale;
  title: string;
  shareImagePath?: string | null;
  /** e.g. `/insights/slug` — uses a per-entry `opengraph-image` route when no photo. */
  generatedCardPathSuffix?: string;
}): OpenGraphImageDescriptor[] {
  if (shareImagePath) {
    return [
      {
        url: absolutePublicAsset(shareImagePath),
        width: OG_WIDTH,
        height: OG_HEIGHT,
        alt: title,
      },
    ];
  }
  if (generatedCardPathSuffix) {
    return [entryOpenGraphImage(locale, generatedCardPathSuffix, title)];
  }
  return [defaultLocaleOpenGraphImage(locale)];
}