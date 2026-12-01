import { getExperience, buildExperienceStaticParams } from "@/lib/projects";
import { isLocale } from "@/lib/i18n";
import { openGraphImageContentType, openGraphImageSize, renderEntryOgImage } from "@/lib/og-image-response";

export const size = openGraphImageSize;
export const contentType = openGraphImageContentType;

export function generateStaticParams() {
  return buildExperienceStaticParams();
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export default async function Image({ params }: Props) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) return renderEntryOgImage("fr", "OPEN", "");
  const reference = getExperience(raw, slug);
  if (!reference) return renderEntryOgImage(raw, "OPEN", "");
  return renderEntryOgImage(raw, reference.title, reference.metaDescription);
}