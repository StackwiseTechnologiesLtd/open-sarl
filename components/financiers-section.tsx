import { Container } from "@/components/container";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { SectionIntro } from "@/components/section-intro";
import type { Dictionary } from "@/lib/i18n";

const icons: IconName[] = ["account_balance", "domain", "rule", "construction", "verified", "visibility"];

export function FinanciersSection({ dict }: { dict: Dictionary }) {
  const financiers = dict.financiers;

  return (
    <section id="financiers" className="section-shell-muted py-section-gap">
      <Container>
        <Reveal>
          <SectionIntro title={financiers.title} intro={financiers.intro} align="center" className="mb-8 sm:mb-10" />
        </Reveal>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {financiers.categories.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.03} className="h-full">
              <article className="editorial-card flex h-full flex-col gap-3 bg-white p-6 sm:p-7">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/8 text-primary">
                  <Icon name={icons[index % icons.length]} className="h-5 w-5" />
                </div>
                <h3 className="font-headline-md text-base font-semibold sm:text-lg">{item.title}</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant sm:text-body-md">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.08}>
          <p className="mx-auto mt-8 max-w-prose text-center text-xs leading-relaxed text-on-surface-variant sm:mt-10 sm:text-sm">
            {financiers.disclaimer}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}