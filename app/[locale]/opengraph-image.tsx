import { isLocale, locales } from "@/lib/i18n";
import { openGraphImageContentType, openGraphImageSize, renderDefaultLocaleOgImage } from "@/lib/og-image-response";

export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

export default async function Image({ params }: Props) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "fr";
  return renderDefaultLocaleOgImage(locale);
}
