import { describe, expect, it } from "vitest";
import {
  absoluteHreflangAlternates,
  discoverabilityUserAgents,
  disallowForCrawlers,
  hreflangAlternates,
  marketingSitemapUrls,
} from "./seo";
import { siteUrl } from "./site";

describe("seo discovery", () => {
  it("blocks admin and internal tools but keeps marketing pages crawlable", () => {
    const disallow = disallowForCrawlers();
    expect(disallow).toContain("/fr/admin/");
    expect(disallow).toContain("/en/admin/");
    expect(disallow).toContain("/fr/share/");
    expect(disallow).toContain("/en/share/");
    expect(disallow).not.toContain("/fr/portfolio");
  });

  it("lists AI and search crawlers explicitly", () => {
    expect(discoverabilityUserAgents).toContain("GPTBot");
    expect(discoverabilityUserAgents).toContain("ClaudeBot");
    expect(discoverabilityUserAgents).toContain("Google-Extended");
  });

  it("builds bilingual sitemap URLs on the production host", () => {
    const urls = marketingSitemapUrls();
    expect(urls.length).toBeGreaterThan(10);
    expect(urls).toContain(`${siteUrl}/fr`);
    expect(urls).toContain(`${siteUrl}/en/portfolio`);
    expect(urls).toContain(`${siteUrl}/fr/contact`);
    expect(urls.some((url) => url.includes("/insights/"))).toBe(true);
  });

  it("includes x-default hreflang on key pages", () => {
    expect(hreflangAlternates("/contact")["x-default"]).toBe("/fr/contact");
    expect(absoluteHreflangAlternates("/portfolio").fr).toBe(`${siteUrl}/fr/portfolio`);
  });
});