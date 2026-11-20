import { describe, expect, it } from "vitest";
import { getFeaturedExperienceSlugs, getFeaturedInsightSlugs } from "@/lib/project-references";
import { getAllExperiences, getAllInsights, getInsight } from "@/lib/projects";

describe("portfolio split", () => {
  it("treats LinkedIn catalog items as insights only", () => {
    const insights = getAllInsights("fr");
    const experiences = getAllExperiences("fr");
    expect(insights.length).toBeGreaterThan(0);
    expect(experiences.length).toBe(0);
    expect(getFeaturedInsightSlugs().length).toBeGreaterThan(0);
    expect(getFeaturedExperienceSlugs()).toEqual([]);
  });

  it("resolves an insight without exposing it as an experience", () => {
    const slug = getFeaturedInsightSlugs()[0];
    expect(getInsight("fr", slug)?.title.length).toBeGreaterThan(0);
    expect(getAllExperiences("fr").some((item) => item.project.slug === slug)).toBe(false);
  });
});