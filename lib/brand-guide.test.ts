import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CardSheet } from "@/components/brand/specimens";
import {
  brandColors,
  brandGuide,
  brandSectionIds,
  cardArtboard,
  cardBoard,
  contrastRatio,
  correspondence,
  invoiceLines,
  staffCards,
  invoiceTotal,
  navy,
  paper,
  stationeryFooterItems,
} from "./brand-guide";
import { getDictionary } from "./i18n";
import { contactEmail, siteHost } from "./site";

describe("brand guide", () => {
  it("keeps the same sections in French and English", () => {
    for (const id of brandSectionIds) {
      expect(brandGuide.fr.nav[id].length).toBeGreaterThan(0);
      expect(brandGuide.en.nav[id].length).toBeGreaterThan(0);
    }
    expect(brandGuide.fr.letterSections).toHaveLength(brandGuide.en.letterSections.length);
    expect(brandGuide.fr.files.map((file) => file.href)).toEqual(brandGuide.en.files.map((file) => file.href));
  });

  it("keeps the business card board on the 6248×3595 ratio", () => {
    const ratio = cardBoard.width / cardBoard.height;
    const source = cardArtboard.width / cardArtboard.height;
    expect(Math.abs(ratio - source)).toBeLessThan(0.01);
  });

  it("uses the printed navy and keeps paper text at AAA", () => {
    expect(brandColors[0]?.hex).toBe(navy);
    expect(contrastRatio(navy, paper)).toBeGreaterThan(7);
    expect(contrastRatio(paper, "#E7E8EC")).toBeLessThan(4.5);
    expect(invoiceLines.reduce((sum, line) => sum + line.amount, 0)).toBe(invoiceTotal);
  });

  it("uses the published site host on correspondence", () => {
    expect(correspondence.site).toBe(siteHost);
  });

  it("prints the company email on stationery", () => {
    expect(correspondence.email).toBe(contactEmail);
    expect(stationeryFooterItems()).toContain(contactEmail);
    expect(stationeryFooterItems().join(" ")).not.toContain("gmail.com");
    const footer = stationeryFooterItems().join(" ");
    expect(footer).toContain("+243 814 279 213");
    expect(footer).not.toContain("994 261 675");
  });

  it("prints a card for each named holder", () => {
    expect(staffCards.map((person) => person.name)).toEqual([
      "Ir DEAN ERIC MULIMBI",
      "Marie France Bashizi",
      "Charles Irenge Katutu",
    ]);
    expect(staffCards[0]).toMatchObject({
      title: "Founder | Principle",
      email: "deancin@gmail.com",
    });
    expect(staffCards[1]).toMatchObject({
      title: "Directrice Générale",
      email: "mf2dean@gmail.com",
      phones: ["+243 994 202 944"],
    });
    expect(staffCards[2]).toMatchObject({
      title: "Administrateur-Financier",
      email: "irengecharles795@gmail.com",
      phones: ["+243 974 160 279"],
    });
    expect(brandGuide.fr.printPack.sheets["card-marie-front"]).toContain("Marie France Bashizi");
    expect(brandGuide.en.printPack.sheets["card-charles-front"]).toContain("Charles Irenge Katutu");
  });

  it("renders each holder's name, title, phone, and email on the card", () => {
    for (const person of staffCards) {
      const html = renderToStaticMarkup(
        createElement(CardSheet, { copy: brandGuide.en, variant: "front", person }),
      );
      expect(html).toContain(person.name);
      expect(html).toContain(person.title);
      expect(html).toContain(person.email);
      for (const phone of person.phones) expect(html).toContain(phone);
    }
    const back = renderToStaticMarkup(
      createElement(CardSheet, { copy: brandGuide.fr, variant: "back" }),
    );
    expect(back).not.toContain("Marie France Bashizi");
    expect(back).not.toContain("mf2dean@gmail.com");
  });

  it("links the public site footer to About", () => {
    expect(getDictionary("fr").footer.companyLinks.some((item) => item.href === "/about")).toBe(true);
    expect(getDictionary("en").footer.companyLinks.some((item) => item.href === "/about")).toBe(true);
  });
});
