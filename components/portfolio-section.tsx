import { ButtonLink } from "@/components/button";
import { Container } from "@/components/container";
import { Icon } from "@/components/icon";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { SectionIntro } from "@/components/section-intro";
import { getFeaturedInsights } from "@/lib/projects";
import { getProjectImage } from "@/lib/project-images";
import type { Dictionary, Locale } from "@/lib/i18n";
import { insightPath, portfolioPath } from "@/lib/portfolio-paths";

export function PortfolioSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const portfolio = dict.portfolio;
  const featured = getFeaturedInsights(locale);
  const portfolioHref = portfolioPath(locale);

  return (
    <section id="portfolio" className="section-shell-muted py-section-gap">
      <Container>
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <SectionIntro title={portfolio.title} intro={portfolio.intro} />
          </Reveal>
          <ButtonLink href={`${portfolioHref}#insights`} variant="ghost" className="hidden shrink-0 md:inline-flex">
            {portfolio.viewAllCta}
            <Icon name="chevron_right" className="h-5 w-5" />
          </ButtonLink>
        </div>
        <Reveal className="mb-6 sm:mb-8">
          <h3 className="font-headline-md text-base font-semibold text-on-surface sm:text-lg">{portfolio.insightsTitle}</h3>
          <p className="mt-2 max-w-prose text-sm text-on-surface-variant sm:text-body-md">{portfolio.insightsIntro}</p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-gutter lg:grid-cols-3">
          {featured.map(({ project }, index) => (
            <Reveal key={project.slug} delay={index * 0.04} className="h-full">
              <ProjectCard
                href={insightPath(locale, project.slug)}
                title={project.title}
                summary={project.summary}
                imageSrc={getProjectImage(project.slug)}
                imageAlt={project.title}
                ctaLabel={portfolio.viewInsightCta}
              />
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ButtonLink href={`${portfolioHref}#references`} variant="ghost" className="text-sm">
            {portfolio.experiencesTitle}
            <Icon name="chevron_right" className="h-4 w-4" />
          </ButtonLink>
          <div className="md:hidden">
            <ButtonLink href={`${portfolioHref}#insights`} variant="ghost" full className="w-full sm:w-auto">
              {portfolio.viewAllCta}
              <Icon name="chevron_right" className="h-5 w-5" />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}