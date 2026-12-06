import { EnquiryForm } from "@/components/enquiry-form";
import { Arrow } from "@/components/ui";
import { Masthead } from "@/components/masthead";
import { company, projects } from "@/lib/content";
import { pageMetadata, resolveMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return resolveMetadata(
    pageMetadata(
    "Get in touch",
      "Talk to SLN Infra about your next home. Explore villa communities, ask a question or arrange a visit in Bengaluru or Hyderabad.",
      "/contact",
    ),
    "/contact",
  );
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; intent?: string }>;
}) {
  const query = await searchParams;
  const initialProject = projects.some((p) => p.slug === query.project)
    ? query.project!
    : "";
  return (
    <div className="contact-page">
      <Masthead
        index="01"
        section="Let’s start a conversation"
        title={
          <>
            Your next chapter
            <br />
            <em>starts here.</em>
          </>
        }
        lede={
          <>
            A question. A conversation. A visit. However you’d like to begin,
            we’re here to help.
          </>
        }
      />
      <div className="contact-grid">
        <section
          className="contact-details"
          aria-label="SLN Infra contact information"
        >
          <div>
            <p className="label">Give us a call</p>
            <div className="phone-list">
              {company.phones.map((p) => (
                <a key={p.href} className="contact-large-link" href={p.href}>
                  {p.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <p className="label">Write to us</p>
            <a className="contact-large-link" href={`mailto:${company.email}`}>
              {company.email}
            </a>
          </div>
          <div>
            <p className="label">Visit our office</p>
            <p>{company.address}</p>
            <a
              className="text-link"
              href={company.map}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions <Arrow diagonal />
            </a>
          </div>
          <div>
            <p className="label">Channel partners</p>
            <p>
              Firms representing buyers can register with our sales team.
            </p>
            <a className="text-link" href="/channel-partners">
              Partner with SLN Infra <Arrow diagonal />
            </a>
          </div>
          <div className="contact-map">
            <iframe
              title="SLN Infra office location in Dodda Banaswadi, Bengaluru"
              src="https://maps.google.com/maps?q=SLN%20Infra%20Builders%20Dodda%20Banaswadi%20Bengaluru&t=&z=14&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <p className="form-help">Map provided by Google Maps.</p>
          </div>
        </section>
        {/* Shown only where the form cannot work. See SCRIPTING FALLBACKS in
            globals.css for why this is a class and not a `<noscript>`. */}
        <p className="no-script">
          To enquire, please call{" "}
          <a href={company.phones[0].href}>{company.phones[0].label}</a> /{" "}
          <a href={company.phones[1].href}>{company.phones[1].label}</a> or
          email{" "}
          <a href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
        <EnquiryForm
          initialProject={initialProject}
          visit={query.intent === "visit"}
          source="contact"
          deliveryEnabled={Boolean(
            process.env.ENQUIRY_WEBHOOK_URL &&
            process.env.ENQUIRY_WEBHOOK_SECRET,
          )}
        />
      </div>
    </div>
  );
}
