import { Hero } from "@/components/home/hero";
import { Manifesto } from "@/components/home/manifesto";
import { Streetscape } from "@/components/home/streetscape";
import { ProjectIndex } from "@/components/home/project-index";
import { AfterDark } from "@/components/home/after-dark";
import { Principles } from "@/components/home/principles";
import { Testimonials } from "@/components/home/testimonials";
import { EnquirySection } from "@/components/enquiry-section";
import { pageMetadata, resolveMetadata } from "@/lib/metadata";

export async function generateMetadata() {
  return resolveMetadata(
    pageMetadata(
    "Nature-inspired villas in Bengaluru & Hyderabad",
      "Discover thoughtfully designed villa communities by SLN Infra. Explore homes in Bengaluru and Hyderabad, where architecture and nature come together.",
      "/",
    ),
    "/",
  );
}

/**
 * The homepage is written as a sequence of visual worlds rather than a stack of
 * components: dusk, paper, street, ink, night, clay, testimony, dusk again. No
 * two consecutive sections share a background, a layout or a way of moving,
 * which is what keeps a long scroll feeling composed instead of repetitive.
 *
 * The page closes on the form itself rather than on a link to one. The reviews
 * sit immediately before it, where the last thing read before enquiring is
 * somebody else's account of having done so. That section renders nothing until
 * real reviews exist, and when it does the clay field runs straight into the
 * dusk photograph as it did before.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Streetscape />
      <ProjectIndex />
      <AfterDark />
      <Principles />
      <Testimonials />
      <EnquirySection
        source="homepage"
        eyebrow="Your next chapter"
        title={
          <>
            Let&rsquo;s build
            <br />
            <em>what comes next.</em>
          </>
        }
        lede={
          <>
            A home is a personal choice. Tell us what you&rsquo;re looking for
            and we&rsquo;ll take it from there.
          </>
        }
        image={{
          src: "/images/nidhi-palms.webp",
          width: 2400,
          height: 1644,
          alt: "",
        }}
      />
    </>
  );
}
