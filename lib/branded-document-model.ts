import { cardIdentity, correspondence } from "@/lib/brand-guide";
import type { DocumentId } from "@/lib/documents";

export type TextBlock =
  | { kind: "kicker"; text: string }
  | { kind: "sheetTitle"; text: string }
  | { kind: "h"; text: string; spaced?: boolean }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "cols"; columns: { title: string; items: string[] }[] };

export type BrandedPage =
  | { kind: "cover"; kicker: string; title: string; subtitle: string; lead: string }
  | { kind: "body"; blocks: TextBlock[]; bodyClassName?: string };

export type BrandedDocument = {
  id: DocumentId;
  pages: BrandedPage[];
};

export function brandedContactLine(lang: "en" | "fr") {
  const branch =
    lang === "fr" ? "Branche conseil en infrastructures" : "Infrastructure advisory";
  return `${branch}. ${cardIdentity.address} ${cardIdentity.email} · ${cardIdentity.phones.join(" · ")} · ${correspondence.site}`;
}

export function sheetPage(
  title: string,
  meta: string,
  sections: { title: string; items: string[] }[],
  tags: string,
): BrandedPage {
  const blocks: TextBlock[] = [
    { kind: "h", text: title },
    { kind: "p", text: meta },
  ];
  for (const [index, section] of sections.entries()) {
    blocks.push({ kind: "h", text: section.title, spaced: index > 0 });
    blocks.push({ kind: "ul", items: section.items });
  }
  blocks.push({ kind: "p", text: tags });
  return { kind: "body", blocks };
}
