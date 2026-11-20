import { ButtonLink, PillLink } from "@/components/button";
import { Container } from "@/components/container";
import { Icon } from "@/components/icon";
import { PolePageHero } from "@/components/pole-page-hero";
import { Reveal } from "@/components/reveal";
import { getProjectImage } from "@/lib/project-images";
import type { PoleProjectWithDetail } from "@/lib/projects";
import { mailHref, type Dictionary, type Locale } from "@/lib/i18n";
import { portfolioPath } from "@/lib/portfolio-paths";
import { polePath, type PoleSlug } from "@/lib/poles";

export function ReferenceDetailView({
  locale,
  dict,
  pole,
  reference,
}: {
  locale: Locale;
  dict: Dictionary;
  pole: PoleSlug;
  reference: PoleProjectWithDetail;
}) {
  const home = `/${locale}`;
  const portfolio = dict.portfolio;
  const shared = dict.polePages.shared;
  const poleContent = dict.polePages[pole];
  const portfolioNav =
    dict.nav.find((item) => item.href === "#portfolio")?.label ?? dict.portfolio.title;

  return (
    <main className="page-main page-main--cinema pb-section-gap">
      <PolePageHero
        imageSrc={getProjectImage(reference.slug)}
        imageAlt={reference.title}
        kicker={portfolio.referenceKicker}
        title={reference.title}
        lead={reference.summary}
        crumbs={[
          { href: home, label: dict.ui.brandName },
          { href: `${portfolioPath(locale)}#references`, label: portfolioNav },
          { href: `${portfolioPath(locale)}#references`, label: portfolio.experiencesTitle },
          { href: "#", label: reference.title },
        ]}
        actions={
          <>
            <PillLink href={mailHref(locale, "project")}>{shared.contactCta}</PillLink>
            <ButtonLink href={polePath(locale, pole)} variant="outline-light">
              {shared.backToPole}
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
                  <h2 className="project-detail-panel-title">{portfolio.referenceSnapshotTitle}</h2>
                  <ul className="project-outcomes">
                    {(
                      [
                        [portfolio.mpamotProject, reference.title],
                        [portfolio.mpamotLocation, reference.location],
                        [portfolio.mpamotClient, reference.clientType],
                        [portfolio.mpamotExpertise, reference.sector],
                        [portfolio.mpamotRole, reference.role],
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
                </article>
              </Reveal>

              {reference.body ? (
                <Reveal delay={0.02}>
                  <article className="project-detail-panel">
                    <h2 className="project-detail-panel-title">{shared.contextTitle}</h2>
                    <p className="project-detail-panel-lead">{reference.body}</p>
                  </article>
                </Reveal>
              ) : null}

              {(reference.challenge || reference.approach) && (
                <Reveal delay={0.04}>
                  <article className="project-detail-panel">
                    <div className="project-detail-split">
                      {reference.challenge ? (
                        <div>
                          <h2 className="project-detail-panel-title">{shared.challengeTitle}</h2>
                          <p className="project-detail-prose">{reference.challenge}</p>
                        </div>
                      ) : null}
                      {reference.approach ? (
                        <div>
                          <h2 className="project-detail-panel-title">{shared.approachTitle}</h2>
                          <p className="project-detail-prose">{reference.approach}</p>
                        </div>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              )}

              {reference.deliverables.length > 0 ? (
                <Reveal delay={0.06}>
                  <article className="project-detail-panel">
                    <h2 className="project-detail-panel-title">{shared.deliverablesTitle}</h2>
                    <ul className="project-detail-list project-detail-list--columns">
                      {reference.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ) : null}

              {reference.outcomes.length > 0 ? (
                <Reveal delay={0.08}>
                  <article className="project-detail-panel">
                    <h2 className="project-detail-panel-title">{shared.outcomesTitle}</h2>
                    <ul className="project-outcomes">
                      {reference.outcomes.map((item) => (
                        <li key={item}>
                          <Icon name="check_circle" className="h-5 w-5 shrink-0 text-primary" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ) : null}

              <Reveal delay={0.1}>
                <article className="project-detail-panel">
                  <p className="text-sm text-on-surface-variant">
                    {reference.status} · {poleContent.title.replace(/^OPEN\s+/i, "")}
                  </p>
                </article>
              </Reveal>
            </div>
          </div>
        </Container>
      </div>

      <section className="project-detail-back-section py-10 sm:py-12">
        <Container>
          <ButtonLink href={`${portfolioPath(locale)}#references`} variant="outline">
            <Icon name="chevron_left" className="h-5 w-5" aria-hidden="true" />
            {portfolio.backToPortfolio}
          </ButtonLink>
        </Container>
      </section>
    </main>
  );
}