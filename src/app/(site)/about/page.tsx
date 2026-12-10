import Image from "next/image";
import { ContactCTA, TextLink } from "@/components/ui";
import { RevealText } from "@/components/motion/text";
import { Reveal } from "@/components/motion/primitives";
import { SpecGallery } from "@/components/about/spec-gallery";
import { Recognition } from "@/components/about/recognition";
import { SampleGlide } from "@/components/home/sample-glide";
import {
  company,
  featuredSpecs,
  principles,
  specGroups,
} from "@/lib/content";
import { pageMetadata, resolveMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolveMetadata(
    pageMetadata(
      "About us: ultra-luxury villas, built to a standard",
      "Why families choose SLN Infra: Italian marble, African teakwood doors, Kohler fittings, on-time delivery since 2018, and the Times Business Awards 2026 for Excellence in Emerging Premium Villa Developer.",
      "/about",
      "/images/about/kitchen.webp",
    ),
    "/about",
  );
}

/**
 * About, as a walk through a stone gallery: the materials first, held up as
 * samples on a marble slab, then the specification itself, the
 * recognition and the story. Every claim on the page points at something
 * photographed, specified or published.
 */
export default function AboutPage() {
  const pinned = ["door", "bath", "marble"].map(
    (id) => featuredSpecs.find((s) => s.id === id)!,
  );

  return (
    <>
      {/* The stone palette is scoped to this wrapper, so the rest of the site
          keeps its own colours. */}
      <div className="stone">
      <section className="about-open" aria-labelledby="about-title">
        <div className="sheet about-open-slab">
          <div className="about-open-copy">
            <RevealText as="h1" id="about-title" mode="lines" className="about-open-title">
              Luxury you can
              <br />
              <em>put your hand on.</em>
            </RevealText>
            <Reveal className="about-open-lede">
              <p>
                Since {company.since}, SLN Infra has built villa communities in
                Bengaluru and Hyderabad where quality is something you can see
                and feel in every room.
              </p>
              <TextLink href="#specifications">See what goes into a villa</TextLink>
            </Reveal>
          </div>

          <SampleGlide>
            {pinned.map((spec, i) => (
              <li key={spec.id} className={`about-open-sample about-open-sample--${i + 1}`}>
                <Reveal delay={0.1 + i * 0.1}>
                  <figure className="sample-card">
                    <div className="sample-card-photo">
                      <Image
                        src={spec.image.src}
                        alt={spec.image.alt}
                        width={spec.image.width}
                        height={spec.image.height}
                        sizes="(min-width: 1024px) 22vw, 44vw"
                        priority={i === 0}
                      />
                    </div>
                    <figcaption>{spec.material}</figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </SampleGlide>
        </div>
      </section>

      <section className="about-specs" id="specifications" aria-labelledby="specs-title">
        <div className="sheet">
          <div className="specs-head">
            <RevealText as="h2" id="specs-title" mode="lines">
              What makes it
              <br />
              <em>ultra-luxury.</em>
            </RevealText>
            <Reveal>
              <p className="lede">
                Not an adjective. Five materials, photographed in a finished SLN
                villa, and standard in every community we build.
              </p>
            </Reveal>
          </div>
          <SpecGallery specs={featuredSpecs} />
        </div>

        <div className="sheet specs-schedule">
          <h3 className="specs-schedule-title">And everything you don&rsquo;t see</h3>
          <div className="specs-schedule-groups" role="region" aria-label="Full specification" tabIndex={0}>
            {specGroups.map((g) => (
              <div key={g.title} className="specs-schedule-group">
                <h4>{g.title}</h4>
                <ul>
                  {g.items.map((item) => (
                    // The frame height differs by project (Aura 10 ft, Palms 9 ft),
                    // so this all-community list leaves it out.
                    <li key={item}>{item.replace("9 ft teak wood", "Teak wood")}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Recognition />

      <section className="story" id="our-story" aria-labelledby="story-title">
        <div className="sheet story-grid">
          <RevealText as="h2" id="story-title" mode="lines">
            Building more than homes.
            <br />
            <em>Building a better way&nbsp;of&nbsp;life.</em>
          </RevealText>
          <Reveal className="story-body">
            <p className="lede">
              At SLN Infra, we believe a home is more than just a place to live.
              It is where memories are created, families grow, and the future
              takes shape. We develop thoughtfully planned villa communities in
              Hyderabad and Bengaluru, bringing together the comfort of luxury,
              the beauty of nature, and the assurance of a valuable investment.
            </p>
            <ul className="story-principles">
              {principles.map((p) => (
                <li key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ul>
            <p>
              Since {company.since}, led by founder and Managing Director Gowni
              Sridhar Goud, we have believed trust is built through
              transparency, accountability and attention to the people we build
              for.
            </p>
            <TextLink href="/projects">Explore our communities</TextLink>
          </Reveal>
        </div>
      </section>

      </div>

      <ContactCTA />
    </>
  );
}
