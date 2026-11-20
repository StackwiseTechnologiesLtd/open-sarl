import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { buildLegacyPoleProjectRedirectParams, getExperience, getInsight } from "@/lib/projects";
import { isLocale } from "@/lib/i18n";
import { insightPath, referencePath } from "@/lib/portfolio-paths";
import { isPoleSlug } from "@/lib/poles";

type Props = { params: Promise<{ locale: string; pole: string; project: string }> };

export function generateStaticParams() {
  return buildLegacyPoleProjectRedirectParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, project: projectSlug } = await params;
  if (!isLocale(locale)) return {};
  const insight = getInsight(locale, projectSlug);
  if (insight) return { title: insight.title, description: insight.metaDescription };
  const experience = getExperience(locale, projectSlug);
  if (experience) return { title: experience.title, description: experience.metaDescription };
  return {};
}

export default async function LegacyProjectPage({ params }: Props) {
  const { locale, pole, project: projectSlug } = await params;
  if (!isLocale(locale) || !isPoleSlug(pole)) notFound();

  const insight = getInsight(locale, projectSlug);
  if (insight) permanentRedirect(insightPath(locale, projectSlug));

  const experience = getExperience(locale, projectSlug);
  if (experience) permanentRedirect(referencePath(locale, projectSlug));

  notFound();
}