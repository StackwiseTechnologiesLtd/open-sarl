import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { HideOnBrand } from "@/components/hide-on-brand";
import { SiteJsonLd } from "@/components/site-json-ld";
import { getDictionary, isLocale, locales } from "@/lib/i18n";
import { defaultLocaleOpenGraphImage } from "@/lib/opengraph-meta";
import { hreflangAlternates, localeCanonical, openGraphLocale } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const canonical = localeCanonical(locale);
  const ogImage = defaultLocaleOpenGraphImage(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: dict.meta.title, template: "%s | OPEN" },
    description: dict.meta.description,
    alternates: {
      canonical,
      languages: hreflangAlternates(""),
    },
    openGraph: {
      type: "website",
      locale: openGraphLocale[locale],
      alternateLocale: [locale === "fr" ? openGraphLocale.en : openGraphLocale.fr],
      url: canonical,
      siteName: "OPEN SARL",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [ogImage.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <SiteJsonLd locale={locale} />
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-60 focus:bg-white focus:px-4 focus:py-2"
      >
        {dict.ui.skip}
      </a>
      <HideOnBrand>
        <Header locale={locale} dict={dict} />
      </HideOnBrand>
      <div id="contenu" className="min-w-0">
        {children}
      </div>
      <HideOnBrand>
        <Footer locale={locale} dict={dict} />
      </HideOnBrand>
    </>
  );
}
