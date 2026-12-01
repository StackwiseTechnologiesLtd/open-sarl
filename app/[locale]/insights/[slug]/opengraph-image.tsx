import { getInsight, buildInsightStaticParams } from "@/lib/projects";
import { isLocale } from "@/lib/i18n";
import { openGraphImageContentType, openGraphImageSize, renderEntryOgImage } from "@/lib/og-image-response";

export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export function generateStaticParams() {
  return buildInsightStaticParams();
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export default async function Image({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) return renderEntryOgImage("fr", "OPEN", "");
  const insight = getInsight(raw, slug);
  if (!insight) return renderEntryOgImage(raw, "OPEN", "");
  return renderEntryOgImage(raw, insight.title, insight.metaDescription);
}