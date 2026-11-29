import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/container";
import { ContactForm } from "@/components/contact-form";
import { contactEmail, getDictionary, isLocale, pageAlternates } from "@/lib/i18n";
import { officeAddress, siteHost, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const contact = getDictionary(locale).contactPage;
  return {
    title: contact.metaTitle,
    description: contact.metaDescription,
    alternates: { languages: pageAlternates("/contact") },
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const copy = dict.contactPage;

  return (
    <main className="page-main bg-surface pb-16 md:pb-24">
      <Container>
        <div className="contact-page-layout">
          <div className="contact-page-intro">
            <h1 className="font-headline-xl text-3xl font-bold text-primary sm:text-4xl">{copy.title}</h1>
            <p className="mt-4 text-on-surface-variant sm:text-body-md">{copy.intro}</p>
            <div className="contact-page-aside editorial-card mt-8 p-6 sm:p-7">
              <h2 className="font-headline-md text-lg font-semibold text-on-surface">{copy.officeTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant sm:text-body-md">{officeAddress}</p>
              <h2 className="font-headline-md mt-6 text-lg font-semibold text-on-surface">{copy.directTitle}</h2>
              <p className="mt-2 text-sm text-on-surface-variant sm:text-body-md">
                {copy.directHint}{" "}
                <a className="font-medium text-primary hover:underline" href={`mailto:${contactEmail}`}>
                  {contactEmail}
                </a>
              </p>
              <p className="mt-4 text-sm text-on-surface-variant">
                <a className="text-primary hover:underline" href={siteUrl}>
                  {siteHost}
                </a>
              </p>
            </div>
            <Link href={`/${locale}`} className="mt-8 inline-block font-semibold text-primary hover:underline">
              {copy.back}
            </Link>
          </div>
          <div className="contact-page-form-shell editorial-card p-6 sm:p-8 lg:p-9">
            <ContactForm locale={locale} dict={dict} />
          </div>
        </div>
      </Container>
    </main>
  );
}