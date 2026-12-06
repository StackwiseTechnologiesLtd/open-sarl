"use client";

import Link from "next/link";
import { useState } from "react";
import { DocumentA4Viewport } from "@/components/document-a4-viewport";
import { OpenDocumentSheet } from "@/components/open-document-sheet";
import { getBrandedDocument } from "@/lib/branded-documents";
import type { TextBlock } from "@/lib/branded-document-model";
import { adminBrandingPath } from "@/lib/admin-routes";
import { documentSharePath, getDocument, type DocumentId } from "@/lib/documents";
import { getDictionary, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

function BlockView({ block }: { block: TextBlock }) {
  if (block.kind === "kicker") return <p className="doc-cover-kicker">{block.text}</p>;
  if (block.kind === "sheetTitle") return <h2 className="doc-sheet-title">{block.text}</h2>;
  if (block.kind === "h") {
    return (
      <h2 className={`doc-section-title${block.spaced ? " doc-section-title--spaced" : ""}`}>{block.text}</h2>
    );
  }
  if (block.kind === "p") return <p className="doc-prose">{block.text}</p>;
  if (block.kind === "ul") {
    return (
      <ul className="doc-list doc-list--tight">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.kind === "ol") {
    return (
      <ol className="doc-ordered">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  return (
    <div className="doc-two-col">
      {block.columns.map((column) => (
        <section key={column.title} className="doc-card">
          <h3 className="doc-card-title">{column.title}</h3>
          <ul className="doc-list doc-list--tight">
            {column.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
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
          pageCountHint={`${document.pages.length} · ${viewer.a4PagesHint}`}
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
          {document.pages.map((page, index) =>
            page.kind === "cover" ? (
              <OpenDocumentSheet key={`cover-${index}`} variant="cover">
                <p className="doc-cover-kicker">{page.kicker}</p>
                <h2 className="doc-cover-title">{page.title}</h2>
                <p className="doc-cover-subtitle">{page.subtitle}</p>
                <p className="doc-cover-lead">{page.lead}</p>
              </OpenDocumentSheet>
            ) : (
              <OpenDocumentSheet
                key={`body-${index}`}
                variant="letter"
                bodyClassName={page.bodyClassName ?? "is-brief"}
              >
                {page.blocks.map((block, blockIndex) => (
                  <BlockView key={`${index}-${blockIndex}`} block={block} />
                ))}
              </OpenDocumentSheet>
            ),
          )}
        </DocumentA4Viewport>
      </div>
    </main>
  );
}
