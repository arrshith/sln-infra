import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, ProjectCard } from "@/components/ui";
import { EnquirySection } from "@/components/enquiry-section";
import { Gallery } from "@/components/project/gallery";
import { Amenities, AmenitySet } from "@/components/project/amenities";
import {
  HomeTheatre,
  Highlights,
  Materials,
  Specifications,
} from "@/components/project/catalogue";
import { Connectivity } from "@/components/project/connectivity";
import { FloorPlans } from "@/components/project/floor-plans";
import { ReraPanel } from "@/components/project/rera";
import { EmiCalculator } from "@/components/project/emi-calculator";
import { ProjectView } from "@/components/project/project-view";
import { RevealText } from "@/components/motion/text";
import { Magnetic, Parallax, Reveal } from "@/components/motion/primitives";
import { featuredSpecs, projects } from "@/lib/content";
import { related as relatedProjects } from "@/lib/projects";
import { projectMetadata, resolveMetadata, siteUrl } from "@/lib/metadata";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return resolveMetadata(projectMetadata(project), `/projects/${slug}`);
}

/**
 * A project page assembles itself from whatever SLN has published.
 *
 * Every section is conditional on its own data, and the numbering is computed
 * rather than written in, so a community with three sections is still numbered
 * 01, 02, 03 — never 01, 04, 07. That matters because SLN will fill these in
 * over time: the page has to look deliberate at every stage of being filled,
 * not like a template with holes in it.
 *
 * Nothing here invents content. A missing gallery means no gallery section; a
 * missing price means the calculator runs on the visitor's own figures and says
 * so plainly.
 */
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const related = relatedProjects(project);

  const galleries = project.galleries.filter((g) => g.items.length > 0);
  const plans = (project.configurations ?? []).filter((c) => c.floorPlan);
  const theatrePlans = plans.filter((c) => /home theatre/i.test(c.label));
  const groups = project.amenityGroups?.filter((g) => g.items.length) ?? [];
  const clubhouse = groups.find((g) => /clubhouse/i.test(g.title));
  const outdoor = groups.find((g) => /outdoor/i.test(g.title));
  const shortName = project.name.replace(/^SLN /, "");
  const masterPlanImage = project.masterPlanView ?? project.masterPlan;

  // Reading order, as SLN set it: the case for the community, where it is,
  // the homes, the layout, how they are built (home theatre first), what is
  // shared, then the pictures. Each entry survives only if it has something
  // to show.
  const sections = [
    { id: "overview", label: "Overview", show: true },
    {
      id: "highlights",
      label: "Why choose",
      show: Boolean(project.highlights?.length),
    },
    {
      id: "connectivity",
      label: "Connectivity",
      show: Boolean(project.connectivity?.length),
    },
    { id: "plans", label: "Floor plans", show: plans.length > 0 },
    {
      id: "masterplan",
      label: "Master plan",
      show: Boolean(project.masterPlan),
    },
    {
      id: "specifications",
      label: "Specifications",
      show: Boolean(project.specifications?.length),
    },
    { id: "clubhouse", label: "Clubhouse", show: Boolean(clubhouse) },
    { id: "outdoor", label: "Outdoor", show: Boolean(outdoor) },
    {
      // Communities without the catalogue's grouping keep one flat list.
      id: "amenities",
      label: "Amenities",
      show: !groups.length && project.amenities.length > 0,
    },
    { id: "gallery", label: "Gallery", show: galleries.length > 0 },
    { id: "emi", label: "EMI", show: true },
    { id: "rera", label: "RERA", show: Boolean(project.rera) },
    { id: "location", label: "Location", show: true },
  ].filter((section) => section.show);

  const number = (id: string) =>
    String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Projects",
        item: `${siteUrl}/projects`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: project.name,
        item: `${siteUrl}/projects/${project.slug}`,
      },
    ],
  };

  return (
    <>
      <ProjectView slug={project.slug} stage={project.stage} />

      <section className={`project-hero project-hero-${project.slug}`}>
        <Parallax
          speed={project.heroImage?.still ? 0 : 0.1}
          scale={project.heroImage?.still ? 1 : 1.14}
        >
          <picture>
            {project.heroImage?.mobileSrc ? (
              <source
                media="(max-width: 1023px) and (orientation: portrait)"
                srcSet={
                  getImageProps({
                    src: project.heroImage.mobileSrc,
                    alt: "",
                    width: 1080,
                    height: 2160,
                    sizes: "100vw",
                    loading: "eager",
                  }).props.srcSet
                }
                sizes="100vw"
              />
            ) : null}
            <Image
              src={project.heroImage?.src ?? project.image}
              alt={project.heroImage?.alt ?? project.imageAlt}
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
        </Parallax>
        <div className="project-hero-shade" />
        <div className="project-hero-content">
          <Link href="/projects" className="project-back">
            <span aria-hidden="true">←</span> All communities
          </Link>
          <p className="label label-light">
            {project.location} <span className="label-sep">/</span>{" "}
            {project.city}
          </p>
          <RevealText as="h1" mode="lines" play="load" delay={0.15}>
            {project.name}
          </RevealText>
          <div className="project-hero-bottom">
            <p>
              {project.category}
              <span aria-hidden="true"> · </span>
              {project.status}
            </p>
            <Magnetic>
              {/* The enquiry form is now on this page, so the button moves to
                  it rather than sending someone to the contact page to fill in
                  the community and the reason for writing all over again. */}
              <Link className="button button-amber" href="#enquire">
                <span>Arrange a private visit</span>
                <Arrow diagonal />
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>

      <div className="project-subnav">
        <div>
          <nav aria-label="Project sections">
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.label}
              </a>
            ))}
          </nav>
          <span className="label muted">Architectural visualisation</span>
        </div>
      </div>

      <section id="overview" className="sheet section-pad">
        <div className="detail-intro">
          <p className="sheet-index label">
            <span className="label-num">{number("overview")}</span>
            <span className="label-sep">/</span> A place to belong
          </p>
          <div>
            <RevealText as="h2" mode="lines">
              {project.headline}
            </RevealText>
            <p>{project.description}</p>
          </div>
        </div>

        <Reveal>
          <dl className="project-facts">
            {project.facts.map((fact) => (
              <div key={fact.label} data-stagger>
                <dt className="label muted">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        {project.approvals && (
          <p className="project-approvals label muted">{project.approvals}</p>
        )}
        {project.priceFrom && (
          <p className="project-price-note">
            *Starting prices as published by SLN Infra. Confirm current pricing
            and availability with our team.
          </p>
        )}
      </section>

      {project.highlights && project.highlights.length > 0 && (
        <section id="highlights" className="highlights-section section-pad">
          <div className="sheet highlights-layout">
            <div className="highlights-head">
              <p className="label">
                <span className="label-num">{number("highlights")}</span>
                <span className="label-sep">/</span> Why choose
              </p>
              <RevealText as="h2" mode="lines">
                Why <em>{shortName}.</em>
              </RevealText>
            </div>
            <Highlights items={project.highlights} />
          </div>
        </section>
      )}

      {project.connectivity && project.connectivity.length > 0 && (
        <section id="connectivity" className="sheet section-pad">
          <div className="section-heading">
            <div>
              <p className="label muted">
                <span className="label-num">{number("connectivity")}</span>
                <span className="label-sep">/</span> What is near
              </p>
              <RevealText as="h2" mode="lines">
                Everything you need, <em>close to home.</em>
              </RevealText>
              {project.locality && (
                <p className="connectivity-lede">{project.locality}</p>
              )}
            </div>
          </div>
          <Connectivity
            items={project.connectivity}
            map={project.connectivityMap}
          />
          <p className="connectivity-note">
            Approximate travel times, as published by SLN Infra.
          </p>
        </section>
      )}

      {plans.length > 0 && (
        <section id="plans" className="plans-section section-pad">
          <div className="sheet">
            <div className="section-heading">
              <div>
                <p className="label muted">
                  <span className="label-num">{number("plans")}</span>
                  <span className="label-sep">/</span> Configurations
                </p>
                <RevealText as="h2" mode="lines">
                  Choose your <em>perfect villa.</em>
                </RevealText>
              </div>
            </div>
            <FloorPlans
              configurations={project.configurations ?? []}
              projectName={project.name}
              projectSlug={project.slug}
            />
            <p className="plans-note">
              Areas and plot numbers as published in SLN&rsquo;s catalogue.
              Plans are indicative; confirm the plan for a specific plot with
              our team.
            </p>
          </div>
        </section>
      )}

      {project.masterPlan && masterPlanImage && (
        <section id="masterplan" className="masterplan-section">
          <div>
            <p className="label muted">
              <span className="label-num">{number("masterplan")}</span>
              <span className="label-sep">/</span> The bigger picture
            </p>
            <RevealText as="h2" mode="lines">
              Thoughtfully
              <br />
              <em>planned.</em>
            </RevealText>
            <p>
              {project.masterPlan.caption ??
                "Explore the layout of the community."}
            </p>
            {project.masterPlanNotes && (
              <ul className="masterplan-notes">
                {project.masterPlanNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            )}
            <a
              className="text-link"
              href={project.masterPlan.src}
              target="_blank"
              rel="noopener noreferrer"
            >
              {project.masterPlanView
                ? "Open the plot-numbered plan"
                : "Open full master plan"}{" "}
              <Arrow diagonal />
            </a>
          </div>
          <div>
            <a
              href={masterPlanImage.src}
              target="_blank"
              rel="noopener noreferrer"
              className="masterplan-image"
              aria-label={`View the ${project.name} master plan full size`}
            >
              <Image
                src={masterPlanImage.src}
                alt={masterPlanImage.alt}
                width={masterPlanImage.width}
                height={masterPlanImage.height}
                sizes="(max-width: 1100px) 100vw, 62vw"
                loading="lazy"
              />
            </a>
            {project.masterPlanView && (
              <p className="masterplan-caveat">
                Illustrated view. For plot numbers, use the plot-numbered plan.
              </p>
            )}
          </div>
        </section>
      )}

      {project.specifications && project.specifications.length > 0 && (
        <section id="specifications" className="specs-section section-pad">
          <div className="sheet">
            <div className="section-heading">
              <div>
                <p className="label muted">
                  <span className="label-num">{number("specifications")}</span>
                  <span className="label-sep">/</span> How it is built
                </p>
                <RevealText as="h2" mode="lines">
                  The <em>specification.</em>
                </RevealText>
              </div>
            </div>
            {project.homeTheatre && (
              <HomeTheatre
                image={project.homeTheatre.image}
                text={project.homeTheatre.text}
                plans={theatrePlans}
                features={(project.villa?.features ?? []).filter(
                  (feature) => !/home theatre/i.test(feature),
                )}
              />
            )}
            <Materials specs={featuredSpecs} />
            <Specifications groups={project.specifications} />
          </div>
        </section>
      )}

      {clubhouse && (
        <section id="clubhouse" className="sheet section-pad">
          <div className="section-heading">
            <div>
              <p className="label muted">
                <span className="label-num">{number("clubhouse")}</span>
                <span className="label-sep">/</span> Under one roof
              </p>
              <RevealText as="h2" mode="lines">
                The <em>clubhouse.</em>
              </RevealText>
            </div>
          </div>
          <AmenitySet group={clubhouse} />
        </section>
      )}

      {outdoor && (
        <section id="outdoor" className="outdoor-section section-pad">
          <div className="sheet">
            <div className="section-heading">
              <div>
                <p className="label muted">
                  <span className="label-num">{number("outdoor")}</span>
                  <span className="label-sep">/</span> Out in the open
                </p>
                <RevealText as="h2" mode="lines">
                  Room to <em>breathe.</em>
                </RevealText>
              </div>
            </div>
            <AmenitySet group={outdoor} />
          </div>
        </section>
      )}

      {!groups.length && project.amenities.length > 0 && (
        <section id="amenities" className="sheet section-pad">
          <div className="section-heading">
            <div>
              <p className="label muted">
                <span className="label-num">{number("amenities")}</span>
                <span className="label-sep">/</span> Considered for everyday
                life
              </p>
              <RevealText as="h2" mode="lines">
                Life, with
                <br />
                <em>room for more.</em>
              </RevealText>
            </div>
          </div>
          <Amenities items={project.amenities} />
        </section>
      )}

      {galleries.length > 0 && (
        <section id="gallery" className="gallery-section section-pad">
          <div>
            <div className="section-heading">
              <div>
                <p className="label muted">
                  <span className="label-num">{number("gallery")}</span>
                  <span className="label-sep">/</span> Take a closer look
                </p>
                <RevealText as="h2" mode="lines">
                  A sense of <em>place.</em>
                </RevealText>
              </div>
            </div>
            <Gallery categories={galleries} title={project.name} />
          </div>
        </section>
      )}

      <section id="emi" className="emi-section section-pad">
        <div className="sheet">
          <div className="section-heading">
            <div>
              <p className="label muted">
                <span className="label-num">{number("emi")}</span>
                <span className="label-sep">/</span> What it costs monthly
              </p>
              <RevealText as="h2" mode="lines">
                Plan your <em>home budget.</em>
              </RevealText>
            </div>
          </div>
          <EmiCalculator
            priceFrom={project.priceFrom}
            projectSlug={project.slug}
          />
        </div>
      </section>

      {project.rera && (
        <section id="rera" className="rera-section section-pad">
          <div className="sheet">
            <div className="section-heading">
              <div>
                <p className="label muted">
                  <span className="label-num">{number("rera")}</span>
                  <span className="label-sep">/</span> On the record
                </p>
                <RevealText as="h2" mode="lines">
                  Registered and <em>verifiable.</em>
                </RevealText>
              </div>
            </div>
            <ReraPanel rera={project.rera} projectSlug={project.slug} />
          </div>
        </section>
      )}

      <section id="location" className="location-section">
        <div className="location-grid">
          <div>
            <p className="label label-light">
              <span className="label-num">{number("location")}</span>
              <span className="label-sep">/</span> Your corner of the city
            </p>
            <RevealText as="h2" mode="lines">
              {project.location}
              <br />
              <em>{project.city}.</em>
            </RevealText>
          </div>
          <div>
            <p>
              Come and get a feel for the neighbourhood. Our team can help you
              plan your visit.
            </p>
            {project.address && (
              <address className="location-address">
                <span className="label label-light">Site address</span>
                {project.address}
              </address>
            )}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${project.name} ${project.location} ${project.city}`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link text-link-light"
            >
              Explore the location <Arrow diagonal />
            </a>
          </div>
        </div>
      </section>

      <section className="sheet section-pad">
        <div className="section-heading">
          <RevealText as="h2" mode="lines">
            More places.
            <br />
            <em>More possibilities.</em>
          </RevealText>
          <Link href="/projects" className="text-link">
            All communities <Arrow />
          </Link>
        </div>
        <div className="related-grid">
          {related.map((other) => (
            <ProjectCard key={other.slug} project={other} />
          ))}
        </div>
        <p className="image-disclaimer">
          Images are architectural visualisations supplied by the developer.
          Specifications, pricing and availability should be confirmed with the
          SLN Infra team.
        </p>
      </section>

      {/* The community is already chosen in the picker, and the message is
          written as a visit request — the two things a visitor on this page
          would otherwise have to restate on another one. */}
      <EnquirySection
        source="project"
        project={project.slug}
        visit
        eyebrow={`Enquire about ${project.name}`}
        title={
          <>
            Come and see it
            <br />
            <em>for yourself.</em>
          </>
        }
        lede={
          <>
            Walk the site, see the finishes and ask the questions a
            visualisation can&rsquo;t answer.
          </>
        }
        image={{
          src: project.image,
          width: project.imageWidth,
          height: project.imageHeight,
          alt: "",
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
