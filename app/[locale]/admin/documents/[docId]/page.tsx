import { notFound, redirect } from "next/navigation";
import { BrandedDocumentView } from "@/components/branded-document-view";
import { documentCatalog, getDocument } from "@/lib/documents";
import { isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ locale: string; docId: string }> };

export function generateStaticParams() {
  return documentCatalog.map((doc) => ({ docId: doc.id }));
}

export default async function DocumentViewerPage({ params }: Props) {
  const { locale, docId } = await params;
  if (!isLocale(locale)) redirect("/fr/admin/branding#documents");
  const doc = getDocument(docId);
  if (!doc) notFound();
  return <BrandedDocumentView locale={locale} documentId={doc.id} mode="admin" />;
}
