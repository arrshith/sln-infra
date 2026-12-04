/**
 * What people who bought from SLN say, in their own words.
 *
 * The brief asks for these to come from the company's Google reviews, and that
 * is the only thing this file will ever hold: text somebody actually wrote and
 * published under their own name. Nothing here is written for them, shortened
 * into a better pull-quote or assembled out of several reviews — a testimonial
 * is a claim about a real person's experience, and the one thing it cannot
 * survive is being improved.
 *
 * There are two ways for real reviews to get here, and neither of them is
 * writing one:
 *
 *   1. Live, from SLN's Google Business profile. Set `GOOGLE_PLACES_API_KEY`
 *      and `GOOGLE_PLACE_ID` and `src/lib/google-reviews.ts` reads the profile
 *      at build time and daily after that. This is the intended route: reviews
 *      keep arriving, and a list pasted into a repository is stale the week
 *      after it is pasted.
 *   2. Curated, in the array below. For when the API is not wired up yet, or
 *      when SLN wants a specific set. Paste each review exactly as published.
 *
 * `resolveTestimonials()` prefers whichever is actually available, live first.
 * With neither, the homepage simply does not show the section — see
 * `src/components/home/testimonials.tsx`.
 */

export type Testimonial = {
  /** A stable id, used as a key and by the eventual admin. */
  id: string;
  /** The review exactly as published. Trim only surrounding whitespace. */
  quote: string;
  /** The reviewer's name as it appears on the review. */
  author: string;
  /** e.g. "Homeowner, Nidhi Aura" — only if the reviewer says so themselves. */
  role?: string;
  /** Stars given, out of five. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** ISO date the review was posted. */
  postedAt?: string;
  /** The community they are writing about, where they name one. */
  project?: string;
  /** Link to the review itself, so any claim here can be checked. */
  url?: string;
  /** Hidden from the site without being deleted. */
  published: boolean;
};

/**
 * The business's overall standing on Google. Shown beside the reviews when
 * supplied, and left out entirely otherwise rather than shown as a zero.
 */
export type ReviewProfile = {
  /** Average rating, as Google reports it. */
  rating: number;
  /** How many reviews that average is drawn from. */
  count: number;
  /** The company's Google profile, so the figures can be verified. */
  url: string;
};

/** Awaiting SLN. See docs/validation.md for the outstanding content list. */
export const testimonials: Testimonial[] = [];

/** Awaiting SLN. */
export const googleReviews: ReviewProfile | null = null;

export function publishedTestimonials(): Testimonial[] {
  return testimonials.filter((entry) => entry.published);
}

/**
 * The reviews shown on the homepage. Ordered newest first where a date is
 * given, because a recent review is worth more to a buyer than an old one, and
 * capped so the section stays a selection rather than an archive.
 */
export function featuredTestimonials(limit = 3): Testimonial[] {
  return orderByNewest(publishedTestimonials()).slice(0, limit);
}

/**
 * Newest first, and undated last. A recent review is worth more to a buyer
 * than an old one; nothing else about the order is changed, and no review is
 * promoted or buried for what it says.
 */
function orderByNewest(entries: Testimonial[]): Testimonial[] {
  return entries
    .slice()
    .sort((a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""));
}

/** Reviews that name a particular community, for that project's page. */
export function testimonialsForProject(slug: string, limit = 2): Testimonial[] {
  return publishedTestimonials()
    .filter((entry) => entry.project === slug)
    .slice(0, limit);
}

/**
 * What the homepage should show, having asked Google first.
 *
 * Live reviews win when the feed is configured and answers, because they are
 * the current ones. The curated array is the fallback — for a deployment with
 * no API key, and for the case where the key exists but the request failed, in
 * which case falling back beats blanking a section of the homepage.
 */
export async function resolveTestimonials(limit = 3): Promise<{
  testimonials: Testimonial[];
  profile: ReviewProfile | null;
  source: "google" | "curated" | "none";
}> {
  const { fetchGoogleReviews } = await import("./google-reviews");
  const live = await fetchGoogleReviews();

  if (live?.testimonials.length) {
    return {
      testimonials: orderByNewest(live.testimonials).slice(0, limit),
      profile: live.profile,
      source: "google",
    };
  }

  const curated = featuredTestimonials(limit);
  if (curated.length) {
    return {
      testimonials: curated,
      // A live rating is still worth showing even when the review texts did
      // not come through.
      profile: live?.profile ?? googleReviews,
      source: "curated",
    };
  }

  return { testimonials: [], profile: live?.profile ?? googleReviews, source: "none" };
}
