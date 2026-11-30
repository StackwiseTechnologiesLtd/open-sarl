import { describe, expect, it } from "vitest";
import {
  contactEmail,
  getDictionary,
  isNavActive,
  localePath,
  NAV_HOME_HREF,
  pageAlternates,
  resolveNavItemHref,
  locales,
  mailHref,
} from "./i18n";

describe("locale routing", () => {
  it("rewrites a path into the selected language and keeps the section", () => {
    expect(localePath("/fr/brochure", "en")).toBe("/en/brochure");
    expect(localePath("/en", "fr")).toBe("/fr");
    expect(localePath("/fr#expertise", "en")).toBe("/en#expertise");
    expect(localePath("/fr/portfolio#insights", "en")).toBe("/en/portfolio#insights");
    expect(localePath("/fr/insights/ref-01-faic-2026-fidic-engineering-leadership", "en")).toBe(
      "/en/insights/ref-01-faic-2026-fidic-engineering-leadership",
    );
  });

  it("builds matching hreflang paths for localized routes", () => {
    expect(pageAlternates("/portfolio")).toEqual({
      fr: "/fr/portfolio",
      en: "/en/portfolio",
      "x-default": "/fr/portfolio",
    });
    expect(pageAlternates("insights/foo")).toEqual({
      fr: "/fr/insights/foo",
      en: "/en/insights/foo",
      "x-default": "/fr/insights/foo",
    });
  });

  it("highlights a section only on the homepage, and only after one is chosen", () => {
    expect(isNavActive(NAV_HOME_HREF, "", "/fr")).toBe(true);
    expect(isNavActive(NAV_HOME_HREF, "#missions", "/fr")).toBe(false);
    expect(isNavActive(NAV_HOME_HREF, "", "/fr/portfolio")).toBe(false);
    expect(isNavActive("#expertise", "", "/fr")).toBe(false);
    expect(isNavActive("#expertise", "#expertise", "/fr")).toBe(true);
    expect(isNavActive("#expertise", "#expertise", "/fr/brochure")).toBe(false);
    expect(isNavActive("#poles", "#poles-advisory", "/fr")).toBe(true);
    expect(isNavActive("#poles", "", "/fr/poles/advisory")).toBe(true);
    expect(isNavActive("#portfolio", "", "/fr/portfolio")).toBe(true);
    expect(isNavActive("#portfolio", "#portfolio", "/fr")).toBe(true);
  });

  it("resolves portfolio nav to the portfolio page", () => {
    expect(resolveNavItemHref("fr", NAV_HOME_HREF)).toBe("/fr");
    expect(resolveNavItemHref("fr", "#portfolio")).toBe("/fr/portfolio");
    expect(resolveNavItemHref("fr", "#contact")).toBe("/fr/contact");
    expect(resolveNavItemHref("en", "#missions")).toBe("/en#missions");
  });
});

describe("bilingual content", () => {
  it("keeps the same navigation targets in French and English", () => {
    const targets = locales.map((locale) => getDictionary(locale).nav.map((item) => item.href));
    expect(targets[0]).toEqual(targets[1]);
    expect(targets[0]).toEqual([NAV_HOME_HREF, "#missions", "#poles", "#expertise", "#secteurs", "#portfolio"]);
  });

  it("mirrors dictionary structure across locales", () => {
    const frKeys = Object.keys(getDictionary("fr")).sort();
    const enKeys = Object.keys(getDictionary("en")).sort();
    expect(frKeys).toEqual(enKeys);
    expect(getDictionary("fr").ui.brandName).toBe(getDictionary("en").ui.brandName);
  });

  it("matches the original homepage structure from code.html", () => {
    for (const locale of locales) {
      const copy = getDictionary(locale);
      expect(copy.hero.departments).toHaveLength(2);
      expect(copy.method.items).toHaveLength(4);
      expect(copy.livrables.items).toHaveLength(6);
      expect(copy.livrables.visualNote.length).toBeGreaterThan(20);
      expect(copy.missions.steps).toHaveLength(4);
      expect(copy.polesSection.valueChain.steps).toHaveLength(4);
      expect(copy.portfolio.viewInsightCta.length).toBeGreaterThan(0);
      expect(copy.sectors.items).toHaveLength(4);
      expect(copy.markets.public.needs.length).toBeGreaterThan(2);
      expect(copy.markets.private.needs.length).toBeGreaterThan(2);
      expect(copy.financiers.categories).toHaveLength(6);
      expect(copy.polesSection.practices).toHaveLength(2);
    }
    expect(getDictionary("fr").polesSection.intro).toMatch(/EPC|entrepreneur/i);
    expect(getDictionary("en").polesSection.intro).toMatch(/EPC|general contractor/i);
    expect(getDictionary("fr").hero.platform).toContain("finançables");
    expect(getDictionary("en").hero.platform).toContain("financeable");
    expect(getDictionary("fr").method.items.map((item) => item.title)).toEqual([
      "Préparation des projets",
      "Structuration pour financement bailleurs",
      "Bancabilité et gestion des risques",
      "Conseil stratégique",
    ]);
  });

  it("routes project and newsletter actions to the published address", () => {
    expect(mailHref("en", "project")).toContain(contactEmail);
    expect(mailHref("fr", "newsletter", "ministre@example.gov")).toContain("ministre%40example.gov");
    expect(mailHref("en", "publicProgram")).toContain("Public%20Infrastructure%20Programme");
    expect(mailHref("en", "privateInvestment")).toContain("Private%20Infrastructure%20Investment");
  });
});
