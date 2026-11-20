import { ButtonLink, PillLink } from "@/components/button";
import { Container } from "@/components/container";
import { Reveal } from "@/components/reveal";
import { capabilityStatementPath, mailHref, type Dictionary, type Locale } from "@/lib/i18n";

export function HomeCtaSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const cta = dict.cta;

  return (
    <section id="contact" className="cta-section relative overflow-hidden py-section-gap">
      <div className="cta-pattern absolute inset-0" />
      <Container className="relative z-10 max-w-4xl text-left text-on-primary md:mx-auto md:text-center">
        <Reveal>
          <h2 className="section-display mb-4 sm:mb-5">{cta.title}</h2>
          <p className="section-lead text-primary-fixed mb-8 max-w-[65ch] sm:mb-10 md:mx-auto">{cta.text}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <PillLink href={mailHref(locale, "publicProgram")} className="w-full justify-center sm:min-h-[3.25rem]">
              {cta.publicProgram}
            </PillLink>
            <PillLink href={mailHref(locale, "privateInvestment")} className="w-full justify-center sm:min-h-[3.25rem]">
              {cta.privateInvestment}
            </PillLink>
            <ButtonLink href={mailHref(locale, "partner")} variant="outline-light" size="lg" full className="sm:min-h-[3.25rem]">
              {cta.partner}
            </ButtonLink>
            <ButtonLink
              href={capabilityStatementPath(locale)}
              variant="outline-light"
              size="lg"
              full
              className="sm:min-h-[3.25rem]"
            >
              {cta.capabilityStatement}
            </ButtonLink>
          </div>
          <p className="mt-8 text-sm text-primary-fixed/80 sm:text-body-md">
            <a href={mailHref(locale, "project")} className="font-medium text-white underline-offset-4 hover:underline">
              {cta.generalContact}
            </a>
          </p>
        </Reveal>
      </Container>
    </section>
  );
}