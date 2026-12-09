import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui";
import { RevealText, ScrollWords } from "@/components/motion/text";
import { Reveal } from "@/components/motion/primitives";
import { featuredSpecs } from "@/lib/content";
import { SampleGlide } from "./sample-glide";

/** The teakwood door, the wooden floor and the marble: the statement's "detail". */
const pinned = ["door", "wood", "marble"].map(
  (id) => featuredSpecs.find((s) => s.id === id)!,
);

/**
 * After the dark hero the page turns to stone, in the About page's palette: a
 * marble slab with the statement written in as you read it, and three
 * materials from a finished villa pinned beside it as samples.
 */
export function Manifesto() {
  return (
    <section className="manifesto stone" id="manifesto" aria-labelledby="manifesto-title">
      <div className="sheet manifesto-sheet manifesto-sheet--samples">
        <p className="sheet-index label">
          <span className="label-num">01</span>
          <span className="label-sep">/</span> The SLN way
        </p>

        <div className="manifesto-body">
          <RevealText as="h2" id="manifesto-title" mode="lines" className="manifesto-title">
            A home that feels right.
            <br />
            <em>A place to belong.</em>
          </RevealText>

          <p className="manifesto-sub">Find the perfect home for your family.</p>

          <ScrollWords className="manifesto-statement" accent={[13, 14, 15, 25, 26]}>
            {
              "A good home is more than just four walls. It is where your family grows, where happy memories are made, and where every day feels special."
            }
          </ScrollWords>

          <p className="lede manifesto-lede">
            At <strong>SLN Infra</strong>, we create thoughtfully designed homes with modern
            architecture, comfortable spaces, and peaceful surroundings. Our homes are designed to
            give you and your family a better way of living.
          </p>

          <Reveal className="manifesto-link">
            <Link href="/about" className="text-link">
              Get to know SLN Infra <Arrow />
            </Link>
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
                      sizes="(min-width: 1101px) 18vw, (min-width: 768px) 40vw, 74vw"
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
  );
}
