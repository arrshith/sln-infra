import { test, expect } from "@playwright/test";
import { fetchGoogleReviews } from "../src/lib/google-reviews";
import { resolveTestimonials } from "../src/lib/testimonials";

/**
 * The review feed runs on the server at build time, where a mistake is
 * invisible until it reaches the homepage: a mis-mapped field shows a
 * translated quote instead of the reviewer's own words, and a missing guard
 * puts an unattributed testimonial on the page. These exercise the mapping and
 * every failure path against a stubbed Places API, so no key or network is
 * needed and no request is ever made to Google.
 */

const PLACE = {
  rating: 4.7,
  userRatingCount: 128,
  googleMapsUri: "https://maps.google.com/?cid=1",
  reviews: [
    {
      name: "places/abc/reviews/one",
      rating: 5,
      publishTime: "2026-06-20T10:00:00Z",
      googleMapsUri: "https://maps.google.com/review/one",
      text: { text: "Translated version", languageCode: "en" },
      originalText: { text: "What the reviewer actually wrote", languageCode: "en" },
      authorAttribution: { displayName: "A Reviewer", uri: "https://maps.google.com/u/1" },
    },
    {
      name: "places/abc/reviews/two",
      rating: 4,
      publishTime: "2026-07-02T10:00:00Z",
      text: { text: "Only a translated text here" },
      authorAttribution: { displayName: "Another Reviewer" },
    },
    // No text at all: unusable, a rating with no words.
    { name: "places/abc/reviews/three", rating: 5, authorAttribution: { displayName: "Third" } },
    // No author: an unattributed quote is indistinguishable from one we wrote.
    { name: "places/abc/reviews/four", rating: 5, text: { text: "Anonymous praise" } },
  ],
};

type FetchArgs = { url: string; headers: Record<string, string> };

function stubFetch(
  respond: (args: FetchArgs) => { status: number; body?: unknown },
  seen?: FetchArgs[],
) {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const args = {
      url: String(input),
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    seen?.push(args);
    const { status, body } = respond(args);
    return new Response(status === 204 ? null : JSON.stringify(body ?? {}), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

test.describe("google review feed", () => {
  test.beforeEach(() => {
    process.env.GOOGLE_PLACES_API_KEY = "test-key";
    process.env.GOOGLE_PLACE_ID = "ChIJtest";
  });
  test.afterEach(() => {
    delete process.env.GOOGLE_PLACES_API_KEY;
    delete process.env.GOOGLE_PLACE_ID;
  });

  test("maps a place into testimonials, keeping the reviewer's own words", async () => {
    const seen: FetchArgs[] = [];
    const restore = stubFetch(() => ({ status: 200, body: PLACE }), seen);
    try {
      const feed = await fetchGoogleReviews();
      expect(feed).not.toBeNull();

      // The key travels in a header, never in the URL, where it would be
      // logged by every proxy in the path.
      expect(seen[0].url).toContain("/places/ChIJtest");
      expect(seen[0].url).not.toContain("test-key");
      expect(seen[0].headers["X-Goog-Api-Key"]).toBe("test-key");

      // Two of the four are usable; the other two are dropped, not patched up.
      expect(feed!.testimonials).toHaveLength(2);

      const [first, second] = feed!.testimonials;
      expect(first.quote).toBe("What the reviewer actually wrote");
      expect(first.author).toBe("A Reviewer");
      expect(first.rating).toBe(5);
      expect(first.url).toBe("https://maps.google.com/review/one");
      expect(first.id).toBe("places/abc/reviews/one");
      // Falls back to the translated text only when there is no original.
      expect(second.quote).toBe("Only a translated text here");

      expect(feed!.profile).toEqual({
        rating: 4.7,
        count: 128,
        url: "https://maps.google.com/?cid=1",
      });
    } finally {
      restore();
    }
  });

  test("is inert without configuration, and never throws on a bad response", async () => {
    delete process.env.GOOGLE_PLACES_API_KEY;
    expect(await fetchGoogleReviews()).toBeNull();

    process.env.GOOGLE_PLACES_API_KEY = "test-key";
    for (const status of [403, 429, 500]) {
      const restore = stubFetch(() => ({ status, body: { error: "nope" } }));
      try {
        expect(await fetchGoogleReviews(), `status ${status}`).toBeNull();
      } finally {
        restore();
      }
    }

    const boom = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error("network down");
    }) as typeof fetch;
    try {
      expect(await fetchGoogleReviews()).toBeNull();
    } finally {
      globalThis.fetch = boom;
    }
  });

  test("a place with no usable reviews yields no testimonials", async () => {
    const restore = stubFetch(() => ({
      status: 200,
      body: { rating: 4.2, userRatingCount: 9, reviews: [] },
    }));
    try {
      const feed = await fetchGoogleReviews();
      expect(feed!.testimonials).toEqual([]);
      // The rating still stands on its own.
      expect(feed!.profile?.count).toBe(9);
    } finally {
      restore();
    }
  });
});

/**
 * What the homepage actually asks for. The section is only as good as this
 * decision: live reviews when they are there, the curated list when they are
 * not, and nothing at all rather than an empty panel.
 */
test.describe("what the homepage resolves to", () => {
  test.afterEach(() => {
    delete process.env.GOOGLE_PLACES_API_KEY;
    delete process.env.GOOGLE_PLACE_ID;
  });

  test("prefers live reviews, and says where they came from", async () => {
    process.env.GOOGLE_PLACES_API_KEY = "test-key";
    process.env.GOOGLE_PLACE_ID = "ChIJtest";
    const restore = stubFetch(() => ({ status: 200, body: PLACE }));
    try {
      const resolved = await resolveTestimonials();
      expect(resolved.source).toBe("google");
      expect(resolved.testimonials.map((t) => t.author)).toEqual([
        // Newest first: the July review leads the June one.
        "Another Reviewer",
        "A Reviewer",
      ]);
      expect(resolved.profile?.count).toBe(128);
    } finally {
      restore();
    }
  });

  test("falls back rather than blanking when the feed is unavailable", async () => {
    process.env.GOOGLE_PLACES_API_KEY = "test-key";
    process.env.GOOGLE_PLACE_ID = "ChIJtest";
    const restore = stubFetch(() => ({ status: 500 }));
    try {
      const resolved = await resolveTestimonials();
      // No curated reviews are committed, so this is the honest empty case:
      // the section renders nothing. With a curated list it would be "curated".
      expect(resolved.source).toBe("none");
      expect(resolved.testimonials).toEqual([]);
    } finally {
      restore();
    }
  });

  test("is silent with nothing configured at all", async () => {
    const resolved = await resolveTestimonials();
    expect(resolved.source).toBe("none");
    expect(resolved.testimonials).toEqual([]);
  });
});
