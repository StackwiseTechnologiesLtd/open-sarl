import { describe, expect, it } from "vitest";
import { brandedContactLine } from "./branded-document-model";
import { brandedDocumentText, everyCatalogDocumentIsBranded, getBrandedDocument } from "./branded-documents";
import { cardIdentity } from "./brand-guide";
import { documentCatalog, documentSharePath, isDocumentId } from "./documents";

describe("branded source documents", () => {
  it("covers every document in the catalog with a cover and body pages", () => {
    expect(everyCatalogDocumentIsBranded()).toBe(true);
    for (const entry of documentCatalog) {
      const doc = getBrandedDocument(entry.id);
      if (entry.id === "capability-bilingual") {
        expect(doc.pages).toHaveLength(4);
        expect(doc.pages.every((page) => page.kind === "body")).toBe(true);
      } else {
        expect(doc.pages[0]?.kind).toBe("cover");
      }
      expect(doc.pages.some((page) => page.kind === "body")).toBe(true);
      const text = brandedDocumentText(doc.pages);
      expect(text).not.toMatch(/\[Insert|\[Insérer/i);
      expect(text.length).toBeGreaterThan(400);
    }
  });

  it("prints the stationery contact line, not a placeholder", () => {
    const line = brandedContactLine("en");
    expect(line).toContain(cardIdentity.email);
    expect(line).toContain(cardIdentity.phones[0]);
    expect(line).toContain("www.opensarl.com");
  });

  it("builds a public reading path for each document", () => {
    expect(isDocumentId("capability-us-drc-en")).toBe(true);
    expect(isDocumentId("stamp")).toBe(false);
    expect(documentSharePath("fr", "project-sheets-donor-en")).toBe("/fr/share/project-sheets-donor-en");
    expect(documentSharePath("en", "capability-bilingual")).toBe("/en/share/capability-bilingual");
  });
});
