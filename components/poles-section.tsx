import { Container } from "@/components/container";
import { PolePromoCard } from "@/components/pole-promo-card";
import { PolesValueChain } from "@/components/poles-value-chain";
import { Reveal } from "@/components/reveal";
import { SectionIntro } from "@/components/section-intro";
import { poleImages } from "@/lib/images";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { PoleSlug } from "@/lib/poles";

function displayTitle(fullTitle: string) {
  return fullTitle.replace(/^OPEN\s+/i, "");
}

export function PolesSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const poles = dict.polesSection;
  const home = `/${locale}`;

  return (
    <section id="poles" className="section-shell py-section-gap">
      <Container>
        <Reveal>
          <SectionIntro title={poles.title} intro={poles.intro} className="mb-10 sm:mb-12" />
        </Reveal>
        <ul className="pole-promo-grid mb-8 list-none sm:mb-10">
          {poles.practices.map((practice, index) => {
            const slug = practice.id as PoleSlug;
            return (
              <li key={practice.id}>
                <Reveal delay={index * 0.05}>
                  <PolePromoCard
                    id={`poles-${slug}`}
                    href={`${home}${slug === "advisory" ? "/poles/advisory" : "/poles/engineering"}`}
                    title={displayTitle(practice.title)}
                    description={practice.summary}
                    ctaLabel={poles.exploreLabel}
                    imageSrc={poleImages[slug]}
                    imageAlt={practice.title}
                  />
                </Reveal>
              </li>
            );
          })}
        </ul>
        <Reveal>
          <p className="text-on-surface-variant mx-auto mb-10 max-w-prose text-sm leading-relaxed sm:mb-12">
            {poles.disclaimer}
          </p>
        </Reveal>
        <PolesValueChain chain={poles.valueChain} />
      </Container>
    </section>
  );
}