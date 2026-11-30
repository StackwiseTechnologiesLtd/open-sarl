import { getDictionary, type Locale } from "@/lib/i18n";
import { localeCanonical } from "@/lib/seo";
import { contactEmail, officeAddress, siteUrl } from "@/lib/site";

export function SiteJsonLd({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const home = localeCanonical(locale);

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "OPEN SARL",
        legalName: "Optimum Engineering Service SARL",
        url: siteUrl,
        email: contactEmail,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            email: contactEmail,
            availableLanguage: ["French", "English"],
            areaServed: "CD",
          },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: officeAddress,
          addressLocality: "Kinshasa",
          addressCountry: "CD",
        },
        description: dict.meta.description,
      },
      {
        "@type": "WebSite",
        "@id": `${home}/#website`,
        url: home,
        name: dict.meta.title,
        description: dict.meta.description,
        inLanguage: locale === "fr" ? "fr-FR" : "en-US",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "CommunicateAction",
          target: `${siteUrl}/${locale}/contact`,
          name: locale === "fr" ? "Contact" : "Contact",
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${home}/#service`,
        name: "OPEN SARL",
        url: home,
        description: dict.meta.description,
        areaServed: ["Democratic Republic of the Congo", "Central Africa"],
        serviceType: ["Infrastructure advisory", "Engineering and supervision"],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}