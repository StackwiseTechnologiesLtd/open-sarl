import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandedDocumentView } from "@/components/branded-document-view";
import { documentCatalog, getDocument } from "@/lib/documents";
import { getDictionary, isLocale } from "@/lib/i18n";
import { createPageMetadata } from "@/lib/page-metadata";

type Props = { params: Promise<{ locale: string; docId: string }> };

export function generateStaticParams() {
  return documentCatalog.map((doc) => ({ docId: doc.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, docId } = await params;
  if (!isLocale(locale)) return {};
  const doc = getDocument(docId);
  if (!doc) return {};
  const dict = getDictionary(locale);
  return {
    ...createPageMetadata({
      locale,
      pathSuffix: `/share/${doc.id}`,
      title: dict.documentsHub.titles[doc.titleKey],
      description: dict.documentViewer.shareHint,
    }),
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function ShareDocumentPage({ params }: Props) {
  const { locale, docId } = await params;
  if (!isLocale(locale)) notFound();
  const doc = getDocument(docId);
  if (!doc) notFound();
  return <BrandedDocumentView locale={locale} documentId={doc.id} mode="share" />;
}
