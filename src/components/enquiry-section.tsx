import Image from "next/image";
import { EnquiryForm } from "@/components/enquiry-form";
import { Arrow } from "@/components/ui";
import { Parallax } from "@/components/motion/primitives";
import { RevealText } from "@/components/motion/text";
import { company } from "@/lib/content";
import type { LeadFormId } from "@/lib/analytics";
import type { MediaItem } from "@/lib/content";

/**
 * The closing frame, with the form in it.
 *
 * `ContactCTA` asks someone who is ready to enquire to first load another page
 * and find the form again; this section puts the form where the intent is. It
 * keeps the CTA's photographic dusk ground so the page still closes the way it
 * did, and sets the panel on paper over the top — a sheet pinned to a
 * photograph, which is the same figure the rest of the site is built from.
 *
 * The panel is deliberately the *same* `EnquiryForm` the contact and
 * channel-partner pages use. Only `source` changes, so a lead can be filed by
 * where it was raised — the homepage, or a specific project — which is exactly
 * what the lead dashboard groups by.
 */
export function EnquirySection({
  source,
  project = "",
  visit = false,
  eyebrow,
  title,
  lede,
  image,
}: {
  source: LeadFormId;
  /** Preselects a community in the form's picker. */
  project?: string;
  /** Prefills the message as a visit request and retitles the panel. */
  visit?: boolean;
  eyebrow: string;
  title: React.ReactNode;
  lede: React.ReactNode;
  image: MediaItem;
}) {
  return (
    <section className="enquire" id="enquire" aria-labelledby="enquire-title">
      <Parallax className="enquire-media" speed={0.12} scale={1.18}>
        <Image
          src={image.src}
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
        />
      </Parallax>
      <div className="enquire-grade" aria-hidden="true" />

      <div className="sheet enquire-inner">
        <div className="enquire-copy">
          <p className="label label-light">
            <span className="label-tick" />
            {eyebrow}
          </p>
          <RevealText
            as="h2"
            mode="lines"
            className="enquire-title"
            id="enquire-title"
          >
            {title}
          </RevealText>
          <p className="enquire-lede lede">{lede}</p>

          {/* Anyone who would rather not fill in a form should not have to go
              looking for another way to reach the same team. */}
          <div className="enquire-direct">
            <div>
              <p className="label label-light">Call us</p>
              <div className="phone-list">
                {company.phones.map((p) => (
                  <a key={p.href} className="enquire-link" href={p.href}>
                    {p.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <p className="label label-light">Write to us</p>
              <a className="enquire-link" href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </div>
            <div>
              <p className="label label-light">Visit the office</p>
              <p className="enquire-address">{company.address}</p>
              <a
                className="text-link text-link-light"
                href={company.map}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions <Arrow diagonal />
              </a>
            </div>
          </div>
        </div>

        {/* Without scripting the form cannot submit; the cascade hides it and
            the direct contact routes above become the whole section. That rule
            lives in globals.css because a `<noscript>` element here would break
            the next client-side navigation away from this page — the note on
            SCRIPTING FALLBACKS there has the detail. */}
        <div className="enquire-panel">
          <EnquiryForm initialProject={project} visit={visit} source={source} />
        </div>
      </div>
    </section>
  );
}
