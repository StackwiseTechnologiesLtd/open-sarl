import { cardIdentity, correspondence, stationeryPhones } from "@/lib/brand-guide";
import type { DocumentId } from "@/lib/documents";

export type ProjectSection = { title: string; items: string[] };

export type TextBlock =
  | { kind: "kicker"; text: string }
  | { kind: "sheetTitle"; text: string }
  | { kind: "h"; text: string; spaced?: boolean }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "cols"; columns: { title: string; items: string[] }[] }
  | { kind: "table"; headers: readonly [string, string, string]; rows: readonly (readonly [string, string, string])[] }
  | { kind: "project"; title: string; meta: string; sections: ProjectSection[]; tags: string };

export type BrandedPage =
  | { kind: "cover"; kicker: string; title: string; subtitle: string; lead: string }
  | { kind: "body"; blocks: TextBlock[]; bodyClassName?: string }
  | { kind: "flow"; blocks: TextBlock[]; bodyClassName?: string };

export type BrandedDocument = {
  id: DocumentId;
  pages: BrandedPage[];
};

export function brandedContactLine(lang: "en" | "fr") {
  const branch =
    lang === "fr" ? "Branche conseil en infrastructures" : "Infrastructure advisory";
  return `${branch}. ${cardIdentity.address} ${correspondence.email} · ${stationeryPhones.join(" · ")} · ${correspondence.site}`;
}

export function projectBlock(
  title: string,
  meta: string,
  sections: ProjectSection[],
  tags: string,
): TextBlock {
  return { kind: "project", title, meta, sections, tags };
}
