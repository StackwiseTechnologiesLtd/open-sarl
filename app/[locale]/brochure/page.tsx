import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CapabilityBrochure } from "@/components/capability-brochure";
import { getDictionary, isLocale, pageAlternates } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const b = getDictionary(locale).brochure;
  return {
    title: b.metaTitle,
    description: b.metaDescription,
    alternates: { languages: pageAlternates("/brochure") },
  };
}

export default async function BrochurePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <main className="page-main brochure-page pb-section-gap">
      <CapabilityBrochure locale={locale} dict={dict} publicView />
    </main>
  );
}