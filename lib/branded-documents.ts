import { bilingualPages } from "@/lib/branded-documents/bilingual";
import type { BrandedDocument, BrandedPage, TextBlock } from "@/lib/branded-document-model";
import { projectSheetPages } from "@/lib/branded-documents/project-sheets";
import { usDrcPages } from "@/lib/branded-documents/us-drc";
import { documentCatalog, type DocumentId } from "@/lib/documents";

const pagesById: Record<DocumentId, BrandedPage[]> = {
  "capability-us-drc-en": usDrcPages,
  "capability-bilingual": bilingualPages,
  "project-sheets-donor-en": projectSheetPages,
};

export function getBrandedDocument(id: DocumentId): BrandedDocument {
  return { id, pages: pagesById[id] };
}

export function brandedDocumentText(pages: BrandedPage[]): string {
  return pages
    .flatMap((page) => {
      if (page.kind === "cover") return [page.kicker, page.title, page.subtitle, page.lead];
      return page.blocks.flatMap((block) => blockText(block));
    })
    .join("\n");
}

function blockText(block: TextBlock): string[] {
  if (block.kind === "h" || block.kind === "p" || block.kind === "kicker" || block.kind === "sheetTitle") {
    return [block.text];
  }
  if (block.kind === "project") return [block.title, block.meta, block.tags];
  if (block.kind === "ul" || block.kind === "ol") return block.items;
  if (block.kind === "table") return [...block.headers, ...block.rows.flat()];
  return block.columns.flatMap((column) => [column.title, ...column.items]);
}

export function everyCatalogDocumentIsBranded() {
  return documentCatalog.every((entry) => (pagesById[entry.id]?.length ?? 0) >= 1);
}
