/**
 * What people who bought from SLN say, in their own words.
 *
 * Hardcoded from SLN's Google reviews: paste each review into `testimonials`
 * below exactly as it appears on Google — the reviewer's name, their stars,
 * their words, the date and a link to the review. Nothing here is written for
 * them, shortened into a better pull-quote or assembled out of several reviews;
 * a testimonial is a claim about a real person's experience.
 *
 * The homepage shows the published ones, newest first. With none, the section
 * is absent from the page — see `src/components/home/testimonials.tsx`.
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

/** Paste Google reviews here, one object each, exactly as published. */
export const testimonials: Testimonial[] = [];

/**
 * SLN's overall Google rating, shown beside the reviews when filled in:
 * { rating: <average>, count: <number of reviews>, url: "<Google profile link>" }
 */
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
