import { Reveal } from "@/components/motion/primitives";
import type { Highlight, SpecGroup } from "@/lib/content";

/**
 * The sections built from a project's catalogue: why choose it, what the villa
 * includes, and how it is built. Each renders only what the catalogue states,
 * and the page omits the section entirely when the data is absent.
 */

/** Reasons to choose the community, set as numbered notes on the dark sheet. */
export function Highlights({ items }: { items: Highlight[] }) {
  return (
    <Reveal>
      <ol className="highlights">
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
 * What the villa includes, as one running line of annotation, then the design
 * ideas behind it as a short schedule.
 */
export function VillaFeatures({
  features,
  notes,
}: {
  features: string[];
  notes: Highlight[];
}) {
  return (
    <div className="villa">
      <ul className="villa-features" aria-label="Villa features">
        {features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <Reveal>
        <dl className="villa-notes">
          {notes.map((note) => (
            <div key={note.title} data-stagger>
              <dt>{note.title}</dt>
              <dd>{note.text}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </div>
  );
}

/** The construction specification, grouped by trade and set in columns. */
export function Specifications({ groups }: { groups: SpecGroup[] }) {
  return (
    <div className="specs">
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
