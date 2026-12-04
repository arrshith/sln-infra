import type { ReviewProfile, Testimonial } from "./testimonials";

/**
 * Reviews, read from SLN's own Google Business profile.
 *
 * SERVER ONLY. `GOOGLE_PLACES_API_KEY` has no `NEXT_PUBLIC_` prefix precisely
 * so it can never be inlined into a client bundle; nothing in here may be
 * imported from a component carrying "use client". The homepage section that
 * uses it is a server component.
 *
 * Why fetch rather than paste: reviews keep arriving. A list pasted into the
 * repository is accurate on the day it is pasted and quietly stale forever
 * after, and the one thing a testimonial has to be is true now. This reads the
 * live profile at build time and again every day.
 *
 * What is deliberately NOT done here: no editing, no shortening, no dropping
 * the ones that read least well. The text is passed through exactly as the
 * reviewer wrote it, attributed to them by name, and linked back to the review
 * on Google so any visitor can check it. That is also what Google's Places
 * policy requires of anyone displaying this data.
 *
 * Configure with:
 *   GOOGLE_PLACES_API_KEY=...   (Places API (New) enabled, key restricted)
 *   GOOGLE_PLACE_ID=ChIJ...     (SLN Infra's place)
 *
 * With either absent this returns null and the curated list in
 * `testimonials.ts` is used instead — see `resolveTestimonials`.
 */

/** Google returns at most five, and documents no way to ask for more. */
const ENDPOINT = "https://places.googleapis.com/v1/places";

/**
 * One day. Google's Places policy permits caching this data for up to thirty
 * days; a day keeps a new review appearing promptly without hitting the API on
 * every render. The homepage stays prerendered either way.
 */
const REVALIDATE_SECONDS = 86400;

type GoogleReview = {
  name?: string;
  rating?: number;
  publishTime?: string;
  googleMapsUri?: string;
  text?: { text?: string; languageCode?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: { displayName?: string; uri?: string };
};

type GooglePlace = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GoogleReview[];
};

export type GoogleReviewFeed = {
  testimonials: Testimonial[];
  profile: ReviewProfile | null;
};

export function googleReviewsConfigured(): boolean {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID);
}

/**
 * Never throws and never blocks a build. A missing key, a revoked key, a
 * quota, a network fault and a malformed payload all resolve to null, and the
 * caller falls back to whatever is in the content layer. A homepage is not
 * worth failing over a review feed.
 */
export async function fetchGoogleReviews(): Promise<GoogleReviewFeed | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) return null;

  let place: GooglePlace;
  try {
    const response = await fetch(
      `${ENDPOINT}/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": key,
          // Places (New) bills by the fields asked for, so ask for four.
          "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
        },
        signal: AbortSignal.timeout(8000),
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
    if (!response.ok) {
      // The body can carry the key back in an error echo; log the status only.
      console.warn(`[google-reviews] Places API responded ${response.status}`);
      return null;
    }
    place = (await response.json()) as GooglePlace;
  } catch {
    console.warn("[google-reviews] Places API request failed");
    return null;
  }

  const testimonials = (place.reviews ?? [])
    .map(toTestimonial)
    .filter((entry): entry is Testimonial => entry !== null);

  const profile: ReviewProfile | null =
    typeof place.rating === "number" && typeof place.userRatingCount === "number"
      ? {
          rating: place.rating,
          count: place.userRatingCount,
          url: place.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${placeId}`,
        }
      : null;

  if (!testimonials.length && !profile) return null;
  return { testimonials, profile };
}

/**
 * A review is only usable if it has words and somebody's name against them.
 * Anything missing either is dropped rather than shown as an anonymous quote —
 * an unattributed testimonial is indistinguishable from one we wrote.
 */
function toTestimonial(review: GoogleReview, index: number): Testimonial | null {
  // `originalText` is what the reviewer typed; `text` may be Google's
  // translation of it. Prefer their own words.
  const quote = (review.originalText?.text || review.text?.text || "").trim();
  const author = review.authorAttribution?.displayName?.trim();
  if (!quote || !author) return null;

  const rating = review.rating;
  return {
    // `name` is Google's stable resource id for the review.
    id: review.name || `google-${index}`,
    quote,
    author,
    rating:
      rating === 1 || rating === 2 || rating === 3 || rating === 4 || rating === 5
        ? rating
        : undefined,
    postedAt: review.publishTime,
    url: review.googleMapsUri || review.authorAttribution?.uri,
    published: true,
  };
}
