import { Container } from "@/components/container";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { SectionIntro } from "@/components/section-intro";
import { getAllExperiences, getAllInsights } from "@/lib/projects";
import { getProjectImage } from "@/lib/project-images";
import type { Dictionary, Locale } from "@/lib/i18n";
import { insightPath, referencePath } from "@/lib/portfolio-paths";

export function PortfolioView({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const portfolio = dict.portfolio;
  const insights = getAllInsights(locale);
  const experiences = getAllExperiences(locale);

  return (
    <main className="page-main pb-section-gap">
      <section className="section-shell border-b border-outline-variant/40 py-12 sm:py-16">
        <Container>
          <Reveal>
            <SectionIntro title={portfolio.pageTitle} intro={portfolio.pageIntro} />
          </Reveal>
        </Container>
      </section>

      <section id="references" className="section-shell py-section-gap">
        <Container>
          <Reveal>
            <SectionIntro title={portfolio.experiencesTitle} intro={portfolio.experiencesIntro} className="mb-8 sm:mb-10" />
          </Reveal>
          {experiences.length === 0 ? (
            <p className="max-w-prose rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-low/40 p-6 text-sm leading-relaxed text-on-surface-variant sm:p-8 sm:text-body-md">
              {portfolio.experiencesEmpty}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-gutter lg:grid-cols-3">
              {experiences.map(({ project }, index) => (
                <Reveal key={project.slug} delay={index * 0.03} className="h-full">
                  <ProjectCard
                    href={referencePath(locale, project.slug)}
                    title={project.title}
                    summary={project.summary}
                    imageSrc={getProjectImage(project.slug)}
                    imageAlt={project.title}
                    ctaLabel={portfolio.viewExperienceCta}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>

      <section id="insights" className="section-shell-muted py-section-gap">
        <Container>
          <Reveal>
            <SectionIntro title={portfolio.insightsTitle} intro={portfolio.insightsIntro} className="mb-8 sm:mb-10" />
          </Reveal>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-gutter lg:grid-cols-3">
            {insights.map(({ project }, index) => (
              <Reveal key={project.slug} delay={index * 0.03} className="h-full">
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
          <p className="mt-10 max-w-prose text-sm leading-relaxed text-on-surface-variant sm:text-body-md">
            {portfolio.note}
          </p>
        </Container>
      </section>
    </main>
  );
}