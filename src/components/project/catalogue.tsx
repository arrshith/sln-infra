import Image from "next/image";
import { Reveal } from "@/components/motion/primitives";
import type {
  Configuration,
  FeaturedSpec,
  Highlight,
  MediaItem,
  SpecGroup,
} from "@/lib/content";

/**
 * The sections built from a project's catalogue: why choose it, and how the
 * villa is built and finished. Each renders only what the catalogue states,
 * and the page omits the section entirely when the data is absent.
 */

/** Reasons to choose the community, set as numbered notes on the dark sheet. */
export function Highlights({ items }: { items: Highlight[] }) {
  return (
    <Reveal>
      <ol className="highlights" aria-label="Why choose it" tabIndex={0}>
        {items.map((item, i) => (
          <li key={item.title} data-stagger>
            <span className="label highlight-num">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

/**
 * The home theatre leads the specification: SLN's own cutaway of the room,
 * the line on where it sits, and the plans that have one, taken from the
 * configurations so the list cannot drift from the floor plans. The rest of
 * what the villa includes follows as one running line of annotation.
 */
export function HomeTheatre({
  image,
  text,
  plans,
  features,
}: {
  image: MediaItem;
  text: string;
  plans: Configuration[];
  features: string[];
}) {
  return (
    <div className="theatre">
      <figure className="theatre-plate">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(max-width: 899px) 100vw, 50vw"
          loading="lazy"
        />
        <figcaption>From SLN&rsquo;s floor-plan illustrations</figcaption>
      </figure>
      <div className="theatre-copy">
        <h3>
          A home theatre, <em>first.</em>
        </h3>
        <p>{text}</p>
        {plans.length > 0 && (
          <ul aria-label="Plans with a home theatre">
            {plans.map((plan) => (
              <li key={plan.id}>
                <span>{plan.label.replace(/ with home theatre$/i, "")}</span>
                <span>
                  {[plan.facing, plan.plotSize].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {features.length > 0 && (
        <ul className="villa-features" aria-label="Also in the villa">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The materials a buyer can see and touch, each photographed in an SLN villa. */
export function Materials({ specs }: { specs: FeaturedSpec[] }) {
  return (
    <Reveal>
      <ul className="materials" aria-label="Materials" tabIndex={0}>
        {specs.map((spec) => (
          <li key={spec.id} data-stagger>
            <figure>
              <Image
                src={spec.image.src}
                alt={spec.image.alt}
                fill
                sizes="(max-width: 699px) 50vw, (max-width: 1100px) 33vw, 18vw"
                loading="lazy"
              />
            </figure>
            <h3>{spec.title}</h3>
            <p>{spec.detail}</p>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

/** The construction specification, grouped by trade and set in columns. */
export function Specifications({ groups }: { groups: SpecGroup[] }) {
  return (
    <div className="specs" role="region" aria-label="Specification" tabIndex={0}>
      {groups.map((group) => (
        <section key={group.title} className="specs-group">
          <h3 className="label">{group.title}</h3>
          <ul>
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
