import Image from "next/image";
import { Reveal } from "@/components/motion/primitives";
import { recognition } from "@/lib/content";

/**
 * Recognition, set on a teak field: the one place the page turns to wood.
 *
 * The award certificate and the press feature are both mounted on the field
 * like the documents they are, with the award also set out in words beneath
 * its certificate. The certificate is shown at the client's instruction.
 */
export function Recognition() {
  const { award, press } = recognition;

  return (
    <section className="recognition" id="recognition" aria-labelledby="recognition-title">
      <div className="sheet recognition-grid">
        <Reveal className="recognition-award">
          <h2 id="recognition-title" className="recognition-title">
            Recognised for what
            <br />
            <em>we build.</em>
          </h2>
          <figure className="recognition-certificate">
            <Image
              src={award.certificate.src}
              alt={award.certificate.alt}
              width={award.certificate.width}
              height={award.certificate.height}
              sizes="(min-width: 1024px) 42vw, 92vw"
            />
          </figure>
          <div className="recognition-award-card">
            <p className="recognition-award-name">{award.name}</p>
            <p className="recognition-award-category">{award.category}</p>
            <p className="recognition-award-by">Presented by {award.by}</p>
          </div>
        </Reveal>

        <Reveal className="recognition-press" delay={0.1}>
          <figure className="recognition-clipping">
            <Image
              src={press.image.src}
              alt={press.image.alt}
              width={press.image.width}
              height={press.image.height}
              sizes="(min-width: 1024px) 46vw, 92vw"
            />
            <figcaption>As featured in {press.outlet}</figcaption>
          </figure>
          <blockquote className="recognition-quote">
            <p>&ldquo;{press.quote}&rdquo;</p>
            <footer>
              {press.speaker}, {press.role}
            </footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  );
}
