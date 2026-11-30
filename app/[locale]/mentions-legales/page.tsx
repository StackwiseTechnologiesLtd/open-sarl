import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/container";
import { contactEmail, getDictionary, isLocale, offices } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const legal = getDictionary(locale).legal;
  return createPageMetadata({
    locale,
    pathSuffix: "/mentions-legales",
    title: legal.metaTitle,
    description: legal.intro,
  });
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <main className="page-main bg-surface pb-16 md:pb-24">
      <Container>
        <div className="max-w-3xl space-y-6">
          <h1 className="font-headline-xl text-3xl font-bold text-primary sm:text-4xl">{dict.legal.title}</h1>
          <p className="text-on-surface-variant">{dict.legal.intro}</p>
          <h2 className="font-headline-md text-2xl font-semibold">{dict.legal.editor}</h2>
          <p className="text-on-surface-variant">
            OPEN SARL
            <br />
            {offices[0]}
            <br />
            <a className="text-primary hover:underline" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
          </p>
          <h2 className="font-headline-md text-2xl font-semibold">{dict.legal.publisher}</h2>
          <p className="text-on-surface-variant">{dict.legal.publisherBody}</p>
          <p className="text-on-surface-variant">{dict.legal.disclaimer}</p>
          <Link href={`/${locale}`} className="inline-block font-bold text-primary hover:underline">
            {dict.legal.back}
          </Link>
        </div>
      </Container>
    </main>
  );
}
