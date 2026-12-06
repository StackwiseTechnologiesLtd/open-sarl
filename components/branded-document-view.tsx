"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandedDocumentBlocks } from "@/components/branded-document-blocks";
import { BrandedFlowPaginator } from "@/components/branded-flow-paginator";
import { DocumentA4Viewport } from "@/components/document-a4-viewport";
import { OpenDocumentSheet } from "@/components/open-document-sheet";
import { getBrandedDocument } from "@/lib/branded-documents";
import type { BrandedPage } from "@/lib/branded-document-model";
import { adminBrandingPath } from "@/lib/admin-routes";
import { documentSharePath, getDocument, type DocumentId } from "@/lib/documents";
import { getDictionary, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

function countStaticSheets(pages: BrandedPage[]) {
  return pages.reduce((n, page) => {
    if (page.kind === "flow") return n;
    return n + 1;
  }, 0);
}

export function BrandedDocumentView({
  locale,
  documentId,
  mode,
}: {
  locale: Locale;
  documentId: DocumentId;
  mode: "admin" | "share";
}) {
  const dict = getDictionary(locale);
  const hub = dict.documentsHub;
  const viewer = dict.documentViewer;
  const entry = getDocument(documentId);
  const document = getBrandedDocument(documentId);
  const title = hub.titles[entry?.titleKey ?? "capabilityUsDrcEn"];
  const sharePath = documentSharePath(locale, documentId);
  const shareUrl = `${siteUrl}${sharePath}`;
  const [copied, setCopied] = useState(false);
  const staticSheets = useMemo(() => countStaticSheets(document.pages), [document.pages]);
  const [flowBySection, setFlowBySection] = useState<Record<string, number>>({});

  const flowTotal = useMemo(
    () => Object.values(flowBySection).reduce((sum, count) => sum + count, 0),
    [flowBySection],
  );

  const totalSheets = flowTotal > 0 ? staticSheets + flowTotal : document.pages.length;

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const backHref = mode === "admin" ? adminBrandingPath(locale, "documents") : `/${locale}`;
  const backLabel = mode === "admin" ? hub.backToList : dict.brochure.back;

  return (
    <main className="page-main brochure-page bg-[#dfe2e8] pb-12 pt-6 sm:pb-16 sm:pt-8 print:bg-white print:pb-0 print:pt-0">
      <div className="mx-auto w-full min-w-0 max-w-none px-4 sm:px-6">
        <DocumentA4Viewport
          title={title}
          downloadLabel={viewer.downloadPdf}
          downloadFileName={entry?.downloadName ?? "OPEN_document.pdf"}
          printLabel={dict.brochure.print}
          pageCountHint={`${totalSheets} · ${viewer.a4PagesHint}`}
          toolbarExtra={
            <div className="doc-a4-share">
              <p className="doc-a4-toolbar-note">{viewer.shareHint}</p>
              <div className="doc-a4-toolbar-links">
                <Link href={backHref}>{backLabel}</Link>
                <button type="button" className="doc-a4-share-copy" onClick={() => void copyShareLink()}>
                  {copied ? viewer.shareCopied : viewer.copyShare}
                </button>
              </div>
              <p className="doc-a4-share-url">{shareUrl}</p>
            </div>
          }
        >
          <div className="branded-doc-stack">
            {document.pages.map((page, index) => {
              if (page.kind === "cover") {
                return (
                  <OpenDocumentSheet key={`cover-${index}`} variant="cover">
                    <p className="doc-cover-kicker">{page.kicker}</p>
                    <h2 className="doc-cover-title">{page.title}</h2>
                    <p className="doc-cover-subtitle">{page.subtitle}</p>
                    <p className="doc-cover-lead">{page.lead}</p>
                  </OpenDocumentSheet>
                );
              }
              if (page.kind === "flow") {
                return (
                  <BrandedFlowPaginator
                    key={`flow-${index}`}
                    sectionKey={`${documentId}-${index}`}
                    blocks={page.blocks}
                    bodyClassName={page.bodyClassName ?? "is-brief is-pack"}
                    onSheetCount={(count) => {
                      setFlowBySection((prev) => ({ ...prev, [`${documentId}-${index}`]: count }));
                    }}
                  />
                );
              }
              return (
                <OpenDocumentSheet
                  key={`body-${index}`}
                  variant="letter"
                  bodyClassName={page.bodyClassName ?? "is-brief"}
                >
                  <BrandedDocumentBlocks blocks={page.blocks} />
                </OpenDocumentSheet>
              );
            })}
          </div>
        </DocumentA4Viewport>
      </div>
    </main>
  );
}