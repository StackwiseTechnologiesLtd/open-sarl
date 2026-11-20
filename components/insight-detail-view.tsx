import { ButtonLink, PillLink } from "@/components/button";
import { Container } from "@/components/container";
import { Icon } from "@/components/icon";
import { InsightMoreSidebar } from "@/components/insight-more-sidebar";
import { PolePageHero } from "@/components/pole-page-hero";
import { Reveal } from "@/components/reveal";
import { getProjectImage } from "@/lib/project-images";
import type { PoleProjectWithDetail } from "@/lib/projects";
import { mailHref, type Dictionary, type Locale } from "@/lib/i18n";
import { portfolioPath } from "@/lib/portfolio-paths";
import type { PoleSlug } from "@/lib/poles";

export function InsightDetailView({
  locale,
  dict,
  pole,
  insight,
}: {
  locale: Locale;
  dict: Dictionary;
  pole: PoleSlug;
  insight: PoleProjectWithDetail;
}) {
  const home = `/${locale}`;
  const portfolio = dict.portfolio;
  const shared = dict.polePages.shared;
  const portfolioNav =
    dict.nav.find((item) => item.href === "#portfolio")?.label ?? dict.portfolio.title;

  return (
    <main className="page-main page-main--cinema pb-section-gap">
      <PolePageHero
        imageSrc={getProjectImage(insight.slug)}
        imageAlt={insight.title}
        kicker={portfolio.insightKicker}
        title={insight.title}
        lead={insight.summary}
        crumbs={[
          { href: home, label: dict.ui.brandName },
          { href: `${portfolioPath(locale)}#insights`, label: portfolioNav },
          { href: `${portfolioPath(locale)}#insights`, label: portfolio.insightsTitle },
          { href: "#", label: insight.title },
        ]}
        actions={
          <>
            {insight.linkedinUrl ? (
              <PillLink href={insight.linkedinUrl} target="_blank" rel="noopener noreferrer">
                {portfolio.viewOnLinkedIn}
              </PillLink>
            ) : null}
            <ButtonLink href={portfolioPath(locale)} variant="outline-light">
              {portfolio.backToPortfolio}
            </ButtonLink>
          </>
        }
      />

      <div className="project-detail-body">
        <Container>
          <div className="project-detail-layout">
            <div className="project-detail-main">
              <Reveal>
                <article className="project-detail-panel">
                  <h2 className="project-detail-panel-title">{portfolio.publicationTitle}</h2>
                  <p className="project-detail-panel-lead">{insight.body}</p>
                </article>
              </Reveal>

              <Reveal delay={0.02}>
                <article className="project-detail-panel">
                  <h2 className="project-detail-panel-title">{portfolio.referenceSnapshotTitle}</h2>
                  <ul className="project-outcomes">
                    {(
                      [
                        [portfolio.mpamotProject, insight.title],
                        [portfolio.mpamotLocation, insight.location],
                        [portfolio.mpamotClient, insight.clientType],
                        [portfolio.mpamotExpertise, insight.sector],
                        [portfolio.mpamotRole, insight.role],
                      ] as const
                    ).map(([label, value]) => (
                      <li key={label}>
                        <span>
                          <span className="font-medium text-on-surface">{label}</span>
                          <span className="mt-1 block text-on-surface-variant">{value}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm text-on-surface-variant">{insight.mandateType}</p>
                </article>
              </Reveal>

              {insight.scope.length > 0 ? (
                <Reveal delay={0.04}>
                  <article className="project-detail-panel">
                    <h2 className="project-detail-panel-title">{shared.scopeTitle}</h2>
                    <ul className="project-detail-list">
                      {insight.scope.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ) : null}

              {insight.hashtags.length > 0 ? (
                <Reveal delay={0.06}>
                  <article className="project-detail-panel">
                    <h2 className="project-detail-panel-title">{shared.deliverablesTitle}</h2>
                    <ul className="project-detail-list project-detail-list--columns">
                      {insight.hashtags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ) : null}
            </div>

            <InsightMoreSidebar locale={locale} pole={pole} dict={dict} currentSlug={insight.slug} />
          </div>
        </Container>
      </div>

      <section className="project-detail-back-section py-10 sm:py-12">
        <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ButtonLink href={`${portfolioPath(locale)}#insights`} variant="outline">
            <Icon name="chevron_left" className="h-5 w-5" aria-hidden="true" />
            {portfolio.backToPortfolio}
          </ButtonLink>
          <ButtonLink href={mailHref(locale, "project")} variant="ghost">
            {shared.contactCta}
          </ButtonLink>
        </Container>
      </section>
    </main>
  );
}