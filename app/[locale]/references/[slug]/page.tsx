import { notFound } from "next/navigation";
import { ReferenceDetailView } from "@/components/reference-detail-view";
import { buildExperienceStaticParams, getExperience } from "@/lib/projects";
import { getDictionary, isLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";
import { catalogExperiences, getProjectReferenceImage } from "@/lib/project-references";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return buildExperienceStaticParams();
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const reference = getExperience(locale, slug);
  if (!reference) return {};
  const shareImagePath = getProjectReferenceImage(slug);
  return createPageMetadata({
    locale,
    pathSuffix: `/references/${slug}`,
    title: reference.title,
    description: reference.metaDescription,
    type: "article",
    shareImagePath,
    generatedCardPathSuffix: shareImagePath ? undefined : `/references/${slug}`,
  });
}

export default async function ReferencePage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const record = catalogExperiences().find((item) => item.slug === slug);
  if (!record) notFound();
  const dict = getDictionary(locale);
  const reference = getExperience(locale, slug);
  if (!reference) notFound();

  return <ReferenceDetailView locale={locale} dict={dict} pole={record.pole} reference={reference} />;
}