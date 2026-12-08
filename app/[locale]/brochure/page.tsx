import { notFound } from "next/navigation";
import "@/app/brand-guide.css";
import { CapabilityBrochure } from "@/components/capability-brochure";
import { getDictionary, isLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const b = getDictionary(locale).brochure;
  return createPageMetadata({
    locale,
    pathSuffix: "/brochure",
    title: b.metaTitle,
    description: b.metaDescription,
  });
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