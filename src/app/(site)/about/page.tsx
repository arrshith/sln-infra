import { ContactCTA, TextLink } from "@/components/ui";
import { Masthead } from "@/components/masthead";
import { RevealText, ScrollWords } from "@/components/motion/text";
import { Reveal } from "@/components/motion/primitives";
import { principles } from "@/lib/content";
import { pageMetadata, resolveMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolveMetadata(
    pageMetadata(
    "About us — building with care since 2018",
      "Get to know SLN Infra. Since 2018, we have brought thoughtful planning, quality construction and a connection to nature to villa communities in Bengaluru and Hyderabad.",
      "/about",
      "/images/aura-6.webp",
    ),
    "/about",
  );
}

export default function AboutPage() {
  return (
    <>
      <Masthead
        index="01"
        section="About us, since 2018"
        title={
          <>
            Good homes begin
            <br />
            with <em>good intentions.</em>
          </>
        }
        lede={
          <>
            Thoughtful planning. Careful construction. An enduring connection to
            the people who call our communities home.
          </>
        }
      />

      <section id="our-story" className="manifesto">
        <div className="sheet manifesto-sheet manifesto-sheet--text manifesto-sheet--split">
          <p className="sheet-index label">
            <span className="label-num">02</span>
            <span className="label-sep">/</span> From an idea to an address
          </p>
          <div className="manifesto-body">
            <RevealText as="h2" mode="lines" className="manifesto-title">
              Built on care.
              <br />
              <em>Made for life.</em>
            </RevealText>
            <ScrollWords className="manifesto-statement" accent={[4, 5]}>
              {
                "SLN Infra began in 2018 with a focus on premium villa communities. Today our work spans Bengaluru and Hyderabad, bringing together architecture, construction and a considered approach to community living."
              }
            </ScrollWords>
            <Reveal className="manifesto-link">
              <p className="lede">
                Our team of architects, engineers and construction professionals
                shares a simple ambition: homes that combine quality, thoughtful
                planning and lasting value. Led by founder Gowni Sridhar Goud, we
                believe trust is built through transparency, accountability and
                attention to the people we build for.
              </p>
              <TextLink href="/projects">Explore our communities</TextLink>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="values-section" aria-labelledby="values-title">
        <div>
          <div className="section-heading">
            <div>
              <p className="label muted">
                <span className="label-num">03</span>
                <span className="label-sep">/</span> What guides us
              </p>
              <RevealText as="h2" mode="lines" id="values-title">
                The things we build
                <br />
                <em>into every home.</em>
              </RevealText>
            </div>
          </div>
          <div className="values-grid">
            {principles.map((principle, i) => (
              <Reveal key={principle.title} delay={i * 0.08}>
                <span className="value-number">{`0${i + 1}`}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
