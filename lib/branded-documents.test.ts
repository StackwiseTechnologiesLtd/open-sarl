import { describe, expect, it } from "vitest";
import { brandedContactLine } from "./branded-document-model";
import { brandedDocumentText, everyCatalogDocumentIsBranded, getBrandedDocument } from "./branded-documents";
import { correspondence } from "./brand-guide";
import { documentCatalog, documentSharePath, isDocumentId } from "./documents";

describe("branded source documents", () => {
  it("covers every document in the catalog with a cover and body pages", () => {
    expect(everyCatalogDocumentIsBranded()).toBe(true);
    for (const entry of documentCatalog) {
      const doc = getBrandedDocument(entry.id);
      if (entry.id === "capability-bilingual") {
        expect(doc.pages).toHaveLength(2);
        expect(doc.pages.every((page) => page.kind === "flow")).toBe(true);
      } else if (entry.id === "capability-us-drc-en" || entry.id === "project-sheets-donor-en") {
        expect(doc.pages.every((page) => page.kind === "flow")).toBe(true);
      } else {
        expect(doc.pages[0]?.kind).toBe("cover");
      }
      expect(doc.pages.some((page) => page.kind === "body" || page.kind === "flow" || page.kind === "cover")).toBe(
        true,
      );
      const text = brandedDocumentText(doc.pages);
      expect(text).not.toMatch(/\[Insert|\[Insérer/i);
      expect(text.length).toBeGreaterThan(400);
      if (entry.id === "capability-bilingual") {
        expect(text).toContain("From infrastructure priorities to financeable, deliverable projects");
        expect(text).toContain("Des priorités d’infrastructures aux projets finançables et réalisables");
        expect(text).toContain("01 · Pipeline and opportunity screening");
        expect(text).toContain("01 · Portefeuilles et opportunités");
        expect(text).toContain("deancin@gmail.com");
        expect(text).toContain("www.linkedin.com/in/dean-eric-mulimbi");
      }
    }
  });

  it("prints the stationery contact line, not a placeholder", () => {
    const line = brandedContactLine("en");
    expect(line).toContain(correspondence.email);
    expect(line).toContain("contact@opensarl.com");
    expect(line).not.toContain("gmail.com");
    expect(line).toContain("+243 814 279 213");
    expect(line).not.toContain("994 261 675");
    expect(line).toContain("www.opensarl.com");
  });

  it("builds a public reading path for each document", () => {
    expect(isDocumentId("capability-us-drc-en")).toBe(true);
    expect(isDocumentId("stamp")).toBe(false);
    expect(documentSharePath("fr", "project-sheets-donor-en")).toBe("/fr/share/project-sheets-donor-en");
    expect(documentSharePath("en", "capability-bilingual")).toBe("/en/share/capability-bilingual");
  });
});
