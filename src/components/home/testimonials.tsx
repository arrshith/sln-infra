import { Arrow } from "@/components/ui";
import { Reveal } from "@/components/motion/primitives";
import { RevealText } from "@/components/motion/text";
import { projects } from "@/lib/content";
import {
  featuredTestimonials,
  googleReviews,
  type Testimonial,
} from "@/lib/testimonials";
import { VoicesSlider } from "./voices-slider";

/**
 * The reviews, set as testimony rather than as marketing.
 *
 * Every other section on this page is SLN speaking. This one is not, so it is
 * drawn differently: no photography, no colour field, nothing moving behind the
 * words — a plain warm sheet with the quotes set large in the serif and the
 * attribution beneath a hairline, the way a statement is filed in a drawing set.
 * The restraint is the point. A review is only worth anything if it looks like
 * the company did not touch it.
 *
 * The reviews are hardcoded in `src/lib/testimonials.ts`, copied from SLN's
 * Google profile. Only the slider that moves them is a client component.
 *
 * It renders nothing at all until real reviews exist. An empty-state panel
 * would be worse than the section's absence here — the homepage is not a place
 * to announce what SLN has not supplied yet — and inventing filler quotes was
 * never an option. See `src/lib/testimonials.ts`.
 */
export function Testimonials() {
  const items = featuredTestimonials(10);
  if (!items.length) return <NothingToShowYet />;

  return (
    <section
      className="voices-section section-pad"
      id="voices"
      aria-labelledby="voices-title"
    >
      <div className="sheet voices-head">
        <div>
          <p className="sheet-index label">
            <span className="label-num">04</span>
            <span className="label-sep">/</span> In their words
          </p>
          <RevealText
            as="h2"
            mode="lines"
            className="voices-title"
            id="voices-title"
          >
            The people who
            <br />
            <em>came to see for themselves.</em>
          </RevealText>
          {/* Three quotes beside an overall rating invite the reader to take
              the three as representative of the hundred. They are a selection —
              whoever chose them, and however — so the page says so rather than
              letting the layout imply otherwise. The rating stays, because it
              is the one figure here drawn from every review; hiding it to make
              the selection less conspicuous would remove the honest half. */}
          <p className="voices-lede">
            A selection of what people have written on our Google profile,
            published unedited.
            {googleReviews ? " The rating is from all of them." : ""}
          </p>
        </div>

        {googleReviews && (
          <div className="voices-score">
            <Stars rating={Math.round(googleReviews.rating)} />
            <p className="voices-score-value">
              {googleReviews.rating.toFixed(1)}
              <span className="label muted"> / 5 on Google</span>
            </p>
            <a
              className="text-link"
              href={googleReviews.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              All {googleReviews.count} reviews <Arrow diagonal />
            </a>
          </div>
        )}
      </div>

      {/* One `Reveal` around the row rather than one per card: the cards are a
          subgrid of this list, and a wrapper element between the list and each
          card would break the rows they share. `data-stagger` is how `Reveal`
          is told to animate the children instead of the block. */}
      <Reveal className="sheet">
        <VoicesSlider count={items.length}>
          {items.map((entry) => (
            <li key={entry.id} data-stagger>
              <Quote entry={entry} />
            </li>
          ))}
        </VoicesSlider>
      </Reveal>
    </section>
  );
}

/**
 * With no reviews the section is absent from the page, which is right for a
 * visitor and thoroughly confusing for whoever is building the site: a feature
 * that is finished but invisible looks exactly like a feature that was never
 * built. So in development it says why, and in production it is nothing at all.
 *
 * `NODE_ENV` is resolved when this server component renders, so the notice
 * cannot reach a production build.
 */
function NothingToShowYet() {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <section className="voices-empty section-pad" aria-hidden="true">
      <div className="sheet">
        <p className="label muted">
          <span className="label-num">04</span>
          <span className="label-sep">/</span> In their words
        </p>
        <p className="voices-empty-note">
          The testimonials section is built and has no reviews to show, so it
          renders nothing. Visitors never see this notice — it appears in
          development only.
        </p>
        <p className="voices-empty-note muted">
          Paste SLN&rsquo;s Google reviews into{" "}
          <code>src/lib/testimonials.ts</code>, exactly as published. See the
          README under Testimonials.
        </p>
      </div>
    </section>
  );
}

/** Past this, a review set at the full quote size towers over its row. */
const LONG_QUOTE = 260;

function Quote({ entry }: { entry: Testimonial }) {
  const project = projects.find((p) => p.slug === entry.project);
  return (
    <figure className="voice">
      <div className="voice-head">
        {entry.rating && <Stars rating={entry.rating} />}
        {project && <p className="label muted voice-project">{project.name}</p>}
      </div>
      {/* The review itself. Quotation marks are drawn by the layout so that the
          text node stays exactly what was published — line breaks included. */}
      <blockquote
        className="voice-quote"
        data-long={entry.quote.length > LONG_QUOTE ? "true" : undefined}
      >
        {entry.quote}
      </blockquote>
      <div className="rule" aria-hidden="true" />
      <figcaption className="voice-by">
        {/* An initial, not the reviewer's photo: their picture is theirs to
            show on Google, not ours to lift onto a sales page. */}
        <span className="voice-avatar" aria-hidden="true">
          {entry.author.trim().charAt(0).toUpperCase()}
        </span>
        <span className="voice-who">
          <span className="voice-author">{entry.author}</span>
          <span className="label muted voice-source">
            {entry.localGuide && (
              <>
                Local Guide <span className="label-sep">/</span>
              </>
            )}
            {entry.url ? (
              <a href={entry.url} target="_blank" rel="noopener noreferrer">
                Google review <Arrow diagonal />
              </a>
            ) : (
              "Google review"
            )}
          </span>
          {entry.role && <span className="voice-role">{entry.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Stars are a picture of a number, so the number is what is announced; the row
 * itself is hidden from assistive technology rather than read out five times.
 */
function Stars({ rating }: { rating: number }) {
  const value = Math.min(5, Math.max(1, Math.round(rating)));
  return (
    <p className="voice-stars">
      <span className="sr-only">{value} out of 5</span>
      <span className="voice-stars-row" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <svg key={i} viewBox="0 0 24 24" width="14" height="14" data-on={i < value}>
            <path
              fill="currentColor"
              d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9z"
            />
          </svg>
        ))}
      </span>
    </p>
  );
}
