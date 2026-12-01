import { describe, expect, it } from "vitest";
import { defaultLocaleOpenGraphImage, resolveShareImages } from "./opengraph-meta";
import { siteUrl } from "./site";

describe("opengraph-meta", () => {
  it("points default locale cards at localized routes", () => {
    expect(defaultLocaleOpenGraphImage("fr").url).toBe(`${siteUrl}/fr/opengraph-image`);
    expect(defaultLocaleOpenGraphImage("en").url).toBe(`${siteUrl}/en/opengraph-image`);
    expect(defaultLocaleOpenGraphImage("fr").alt).toContain("conseil");
    expect(defaultLocaleOpenGraphImage("en").alt).toContain("advisory");
  });

  it("prefers project photos over generated cards", () => {
    const images = resolveShareImages({
      locale: "fr",
      title: "Test",
      shareImagePath: "/images/projects/foo.jpg",
      generatedCardPathSuffix: "/insights/foo",
    });
    expect(images[0]?.url).toBe(`${siteUrl}/images/projects/foo.jpg`);
  });

  it("uses entry OG routes when no photo", () => {
    const images = resolveShareImages({
      locale: "en",
      title: "Insight title",
      generatedCardPathSuffix: "/insights/slug",
    });
    expect(images[0]?.url).toBe(`${siteUrl}/en/insights/slug/opengraph-image`);
  });
});