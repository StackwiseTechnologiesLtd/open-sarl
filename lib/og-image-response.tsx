import { ImageResponse } from "next/og";
import { getDictionary, type Locale } from "@/lib/i18n";
import { OpenGraphCard, openGraphImageContentType, openGraphImageSize } from "@/lib/opengraph-card";

export { openGraphImageContentType, openGraphImageSize };

export function renderDefaultLocaleOgImage(locale: Locale) {
  const dict = getDictionary(locale);
  return new ImageResponse(
    (
      <OpenGraphCard
        eyebrow={dict.meta.og.eyebrow}
        headline={dict.meta.og.headline}
        subline={dict.meta.og.subline}
      />
    ),
    { ...openGraphImageSize },
  );
}

export function renderEntryOgImage(locale: Locale, headline: string, subline: string) {
  const dict = getDictionary(locale);
  return new ImageResponse(
    (
      <OpenGraphCard
        eyebrow={dict.meta.og.eyebrow}
        headline={headline}
        subline={subline || dict.meta.og.subline}
      />
    ),
    { ...openGraphImageSize },
  );
}