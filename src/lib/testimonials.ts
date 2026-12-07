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
  /** Google marks the reviewer as a Local Guide. */
  localGuide?: boolean;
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

/**
 * Copied from SLN's Google listings on 2026-12-07. Google shows only a relative
 * date ("3 months ago"), so `postedAt` is that converted to a month as of the
 * copy date: approximate, used for ordering only, never displayed.
 */
export const testimonials: Testimonial[] = [
  {
    id: "mistar-nidhi-palms",
    author: "Mistar",
    rating: 5,
    postedAt: "2026-09",
    project: "nidhi-palms",
    quote:
      "I had a great experience with SLN Nidhi Palms. The project is well planned, with a peaceful environment and good connectivity to nearby schools, offices, and essential amenities. The staff was professional, friendly, and transparent throughout the process, making everything smooth and hassle-free. The layout and overall development look promising, making it a good choice for both investment and future living. Overall, I would definitely recommend SLN Nidhi Palms to anyone looking for a quality residential project.",
    published: true,
  },
  {
    // Same reviewer as above, near-identical wording. Two of them side by
    // side read as copy-paste, which costs every other review its credibility.
    id: "mistar-nidhi-aura",
    author: "Mistar",
    rating: 5,
    postedAt: "2026-09",
    project: "nidhi-aura",
    quote:
      "SLN Nidhi Aura is a well-planned residential project with a peaceful atmosphere and excellent location. The layout is clean and thoughtfully designed, with good connectivity to major roads, schools, hospitals, and other daily conveniences. The team was professional, responsive, and transparent throughout the process. It looks like a great option for both homebuyers and investors. Overall, I had a positive experience and would recommend SLN Nidhi Aura to anyone looking for a quality property.",
    published: false,
  },
  {
    id: "direndra-gautam",
    author: "Direndra Gautam",
    rating: 5,
    postedAt: "2026-08",
    project: "nidhi-aura",
    quote:
      "SLN Nidhi Aura exceeded my expectations. The amenities are well planned, the location is convenient, and the team was transparent throughout the process. Great value for money.",
    published: true,
  },
  {
    id: "suddala-abhishek",
    author: "SUDDALA ABHISHEK",
    rating: 5,
    postedAt: "2026-08",
    quote:
      "The project offers a premium feel with modern architecture and quality design. The sales team was professional and explained everything clearly",
    published: true,
  },
  {
    id: "palesh-kumar",
    author: "Palesh Kumar. G.B",
    rating: 5,
    postedAt: "2026-05",
    project: "nidhi-aura",
    quote:
      "SLN Nidhi Aura looks like a very promising new project. The planning and design are modern, with good attention to ventilation and space utilization. The engineering approach and construction quality appear solid so far. The staff has been very professional, responsive, and helpful in explaining all details clearly. Overall, a great first impression.",
    published: true,
  },
  {
    id: "nandini-h",
    author: "Nandini h Nandini h",
    rating: 5,
    postedAt: "2026-05",
    quote:
      "I had a good experience with SLN Projects. The team is professional, responsive, and explains project details clearly. However, improving process clarity and providing more consistent updates would make the experience even better.",
    published: true,
  },
  {
    id: "tanveer-sharif",
    author: "Tanveer Sharif",
    localGuide: true,
    rating: 5,
    postedAt: "2025-12",
    project: "nidhi-palms",
    quote:
      "Good experience visiting SLN Nidhi Palms. I liked The open layout and premium design. The construction looks solid, and the villas are well-designed and spacious",
    published: true,
  },
  {
    id: "prasad-putla",
    author: "Prasad Putla",
    rating: 5,
    postedAt: "2025-12",
    project: "nidhi-palms",
    quote:
      "SLN Nidhi Palms is one of the best Villa Community project in Budigere cross & close to Old Medras Road, Bglr\nQuality 👌\nStructure 👌\nModel/Design👌\nAmenities 👌\nLocation 👌\nPrice very affordable ✅\nWill be highly recommendable for people whomever is looking to upgrade from Apt to Villa, having budget of ₹2.20 to ₹3.80Cr for Spacious Villa.",
    published: true,
  },
  {
    // Posted on the Nidhi Palms listing.
    id: "kamanchi-rakesh",
    author: "kamanchi rakesh",
    rating: 5,
    postedAt: "2025-12",
    project: "nidhi-palms",
    quote:
      "this project has a mix of luxury and nature. Spacious balconies, big windows, and greenery all around – it’s a refreshing change from city living",
    published: true,
  },
  {
    // Posted on the Nidhi Palms listing.
    id: "anmol-bhardwaj",
    author: "Anmol Bhardwaj",
    localGuide: true,
    rating: 5,
    postedAt: "2025-12",
    project: "nidhi-palms",
    quote:
      "The villa stands out with its quality construction, high-end details, and a big balconies that's perfect for morning coffee!",
    published: true,
  },
];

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
