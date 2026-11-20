import { ButtonLink } from "@/components/button";
import { Container } from "@/components/container";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { SectionIntro } from "@/components/section-intro";
import { mailHref, type Dictionary, type Locale } from "@/lib/i18n";

export function MarketsSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const markets = dict.markets;

  return (
    <section id="marches" className="section-shell py-section-gap">
      <Container>
        <Reveal>
          <SectionIntro title={markets.title} intro={markets.intro} align="center" className="mb-10 sm:mb-12" />
        </Reveal>
        <div className="compare-split overflow-hidden rounded-xl border border-outline-variant/45">
          <div className="grid md:grid-cols-2 md:items-stretch">
            <Reveal className="h-full min-h-0">
              <div className="flex h-full min-h-full flex-col border-b border-outline-variant/40 bg-white/70 p-6 sm:p-8 md:border-r md:border-b-0">
                <h3 className="font-headline-md mb-3 flex items-start gap-2.5 text-lg font-semibold sm:text-xl">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/8 text-primary">
                    <Icon name="account_balance" className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">{markets.public.title}</span>
                </h3>
                <p className="mb-6 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">{markets.public.audience}</p>
                <p className="mb-3 text-xs font-semibold tracking-wide text-on-surface uppercase">{markets.needsLabel}</p>
                <ul className="mb-8 flex-1 space-y-2.5">
                  {markets.public.needs.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">
                      <Icon name="chevron_right" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <ButtonLink href={mailHref(locale, "publicProgram")} full className="mt-auto w-full sm:w-auto">
                  {markets.public.cta}
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={0.05} className="h-full min-h-0">
              <div className="flex h-full min-h-full flex-col bg-primary/[0.03] p-6 sm:p-8">
                <h3 className="font-headline-md text-primary mb-3 flex items-start gap-2.5 text-lg font-semibold sm:text-xl">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon name="domain" className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">{markets.private.title}</span>
                </h3>
                <p className="mb-6 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">{markets.private.audience}</p>
                <p className="text-primary mb-3 text-xs font-semibold tracking-wide uppercase">{markets.needsLabel}</p>
                <ul className="mb-8 flex-1 space-y-2.5">
                  {markets.private.needs.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">
                      <Icon name="chevron_right" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <ButtonLink href={mailHref(locale, "privateInvestment")} variant="primary" full className="mt-auto w-full sm:w-auto">
                  {markets.private.cta}
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}