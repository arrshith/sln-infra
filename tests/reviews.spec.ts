import { test, expect } from "@playwright/test";
import {
  featuredTestimonials,
  testimonials,
} from "../src/lib/testimonials";

/**
 * The homepage reviews are hardcoded in src/lib/testimonials.ts. These guard
 * what reaches the page: only published, attributed reviews with words in
 * them, newest first.
 */
test.describe("hardcoded reviews", () => {
  test("every entry is attributed, has text and a valid rating", () => {
    for (const entry of testimonials) {
      expect(entry.author.trim(), entry.id).not.toBe("");
      expect(entry.quote.trim(), entry.id).not.toBe("");
      if (entry.rating !== undefined)
        expect([1, 2, 3, 4, 5], entry.id).toContain(entry.rating);
    }
    const ids = testimonials.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("the homepage gets only published reviews, newest first", () => {
    const featured = featuredTestimonials(10);
    expect(featured.every((t) => t.published)).toBe(true);
    const dates = featured.map((t) => t.postedAt ?? "");
    const dated = dates.filter(Boolean);
    expect(dated).toEqual([...dated].sort().reverse());
  });
});
