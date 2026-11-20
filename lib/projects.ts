import type { Locale } from "@/lib/i18n";
import { locales } from "@/lib/i18n";
import {
  catalogExperiences,
  catalogInsights,
  experiencesForPole,
  getFeaturedExperienceSlugs,
  getFeaturedInsightSlugs,
  getProjectReference,
  insightsForPole,
  type ResolvedProjectReference,
} from "@/lib/project-references";
import { type PoleSlug, poleSlugs, projectPath } from "@/lib/poles";

export type PoleProjectListing = {
  slug: string;
  title: string;
  sector: string;
  location: string;
  clientType: string;
  role: string;
  summary: string;
  status: string;
};

export type PoleProjectWithDetail = ResolvedProjectReference;

export type ProjectListing = {
  pole: PoleSlug;
  project: PoleProjectListing;
};

function toListing(ref: ResolvedProjectReference): PoleProjectListing {
  return {
    slug: ref.slug,
    title: ref.title,
    sector: ref.sector,
    location: ref.location,
    clientType: ref.clientType,
    role: ref.role,
    summary: ref.summary,
    status: ref.status,
  };
}

export function getInsight(locale: Locale, slug: string): ResolvedProjectReference | null {
  const ref = getProjectReference(slug, locale);
  if (!ref) return null;
  const record = catalogInsights().find((item) => item.slug === slug);
  if (!record) return null;
  return ref;
}

export function getExperience(locale: Locale, slug: string): ResolvedProjectReference | null {
  const ref = getProjectReference(slug, locale);
  if (!ref) return null;
  const record = catalogExperiences().find((item) => item.slug === slug);
  if (!record) return null;
  return ref;
}

export function getPoleProject(locale: Locale, pole: PoleSlug, slug: string): PoleProjectWithDetail | null {
  return getExperience(locale, slug)?.pole === pole ? getExperience(locale, slug) : null;
}

export function projectSlugsForPole(pole: PoleSlug) {
  return experiencesForPole(pole).map((item) => item.slug);
}

export function findPoleForProject(slug: string): PoleSlug | null {
  const record = catalogExperiences().find((item) => item.slug === slug);
  return record?.pole ?? insightsForPole("advisory").find((i) => i.slug === slug)?.pole ?? null;
}

export function getAllInsights(locale: Locale): ProjectListing[] {
  return catalogInsights().map((record) => {
    const ref = getProjectReference(record.slug, locale)!;
    return { pole: record.pole, project: toListing(ref) };
  });
}

export function getAllExperiences(locale: Locale): ProjectListing[] {
  return catalogExperiences().map((record) => {
    const ref = getProjectReference(record.slug, locale)!;
    return { pole: record.pole, project: toListing(ref) };
  });
}

export function getFeaturedInsights(locale: Locale): ProjectListing[] {
  return getFeaturedInsightSlugs()
    .map((slug) => {
      const record = catalogInsights().find((item) => item.slug === slug);
      if (!record) return null;
      const ref = getProjectReference(slug, locale);
      if (!ref) return null;
      return { pole: record.pole, project: toListing(ref) };
    })
    .filter((item): item is ProjectListing => item !== null);
}

export function getFeaturedExperiences(locale: Locale): ProjectListing[] {
  return getFeaturedExperienceSlugs()
    .map((slug) => {
      const record = catalogExperiences().find((item) => item.slug === slug);
      if (!record) return null;
      const ref = getProjectReference(slug, locale);
      if (!ref) return null;
      return { pole: record.pole, project: toListing(ref) };
    })
    .filter((item): item is ProjectListing => item !== null);
}

/** @deprecated use getFeaturedInsights */
export function getFeaturedProjects(locale: Locale): ProjectListing[] {
  return getFeaturedInsights(locale);
}

/** @deprecated use getAllInsights */
export function getAllProjects(locale: Locale): ProjectListing[] {
  return getAllInsights(locale);
}

export function buildProjectStaticParams() {
  return locales.flatMap((locale) =>
    poleSlugs.flatMap((pole) =>
      projectSlugsForPole(pole).map((project) => ({ locale, pole, project })),
    ),
  );
}

export function buildInsightStaticParams() {
  return locales.flatMap((locale) =>
    catalogInsights().map((item) => ({ locale, slug: item.slug })),
  );
}

export function buildExperienceStaticParams() {
  return locales.flatMap((locale) =>
    catalogExperiences().map((item) => ({ locale, slug: item.slug })),
  );
}

/** Legacy pole project URLs — still generated so insights can redirect. */
export function buildLegacyPoleProjectRedirectParams() {
  return locales.flatMap((locale) =>
    catalogInsights().map((item) => ({
      locale,
      pole: item.pole,
      project: item.slug,
    })),
  );
}

export function poleProjects(locale: Locale, pole: PoleSlug): ProjectListing[] {
  return experiencesForPole(pole).map((record) => {
    const ref = getProjectReference(record.slug, locale)!;
    return { pole, project: toListing(ref) };
  });
}

export function poleInsights(locale: Locale, pole: PoleSlug): ProjectListing[] {
  return insightsForPole(pole).map((record) => {
    const ref = getProjectReference(record.slug, locale)!;
    return { pole, project: toListing(ref) };
  });
}

export { projectPath };