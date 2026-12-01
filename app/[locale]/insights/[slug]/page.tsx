import { notFound } from "next/navigation";
import { InsightDetailView } from "@/components/insight-detail-view";
import { buildInsightStaticParams, getInsight } from "@/lib/projects";
import { getDictionary, isLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";
import { catalogInsights, getProjectReferenceImage } from "@/lib/project-references";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return buildInsightStaticParams();
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const insight = getInsight(locale, slug);
  if (!insight) return {};
  const shareImagePath = getProjectReferenceImage(slug);
  return createPageMetadata({
    locale,
    pathSuffix: `/insights/${slug}`,
    title: insight.title,
    description: insight.metaDescription,
    type: "article",
    shareImagePath,
    generatedCardPathSuffix: shareImagePath ? undefined : `/insights/${slug}`,
  });
}

export default async function InsightPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const record = catalogInsights().find((item) => item.slug === slug);
  if (!record) notFound();
  const dict = getDictionary(locale);
  const insight = getInsight(locale, slug);
  if (!insight) notFound();

  return <InsightDetailView locale={locale} dict={dict} pole={record.pole} insight={insight} />;
}