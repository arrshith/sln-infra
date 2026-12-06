import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { buildLeadsView, type LeadGroup } from "@/lib/admin/leads-view";
import { LEAD_STATUS_LABEL } from "@/lib/leads/types";
import { signOut } from "../actions";

export const dynamic = "force-dynamic";

/**
 * The lead inbox: every enquiry the website has taken, in a section per
 * community, with repeat enquiries grouped under the first one they matched.
 *
 * Authorization is `requireAdmin()` here, next to the query — the proxy only
 * spares a signed-out visitor the flash of a screen they cannot use.
 */
export default async function LeadsPage() {
  const { user } = await requireAdmin();
  const view = await buildLeadsView();

  return (
    <main className="admin-shell">
      <header className="admin-bar">
        <div>
          <p className="label muted">
            <Link href="/admin">Dashboard</Link> · Enquiries
          </p>
          <h1>Enquiries</h1>
        </div>
        <div className="admin-who">
          <p>
            {user.name}{" "}
            <span className="label muted">· {user.role}</span>
          </p>
          <form action={signOut}>
            <button className="admin-signout" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {!view.persistence ? (
        <section className="admin-panel admin-notice">
          <h2>Enquiries are not being stored</h2>
          <p>
            Nothing has been lost: every enquiry is still validated, tagged with
            its community, checked for duplicates and forwarded to whatever
            <code> ENQUIRY_WEBHOOK_URL</code> points at. They are simply not kept
            here, so there is nothing for this page to show.
          </p>
          <p className="muted">
            Configure a database, or set <code>LEAD_ALLOW_FILE_STORE=1</code> in
            development to use the JSON store.
          </p>
        </section>
      ) : (
        <>
          <p className="admin-count">
            {view.total === 0
              ? "No enquiries yet."
              : `${view.total} ${view.total === 1 ? "enquiry" : "enquiries"} across ${view.sections.filter((s) => s.total).length} communities.`}
          </p>

          {view.sections.map((section) => (
            <section
              key={section.projectSlug ?? "unassigned"}
              className="admin-panel"
            >
              <div className="admin-section-head">
                <div>
                  <h2>{section.title}</h2>
                  {section.location && (
                    <p className="label muted">{section.location}</p>
                  )}
                </div>
                <p className="admin-tally">
                  {section.total}
                  {section.recent > 0 && (
                    <span className="admin-fresh"> · {section.recent} this week</span>
                  )}
                </p>
              </div>

              {section.groups.length === 0 ? (
                <p className="muted">No enquiries for this community yet.</p>
              ) : (
                <ul className="admin-leads">
                  {section.groups.map((group) => (
                    <LeadRow key={group.original.id} group={group} />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </>
      )}
    </main>
  );
}

function LeadRow({ group }: { group: LeadGroup }) {
  const { original, repeats } = group;
  return (
    <li className="admin-lead">
      <div className="admin-lead-main">
        <div>
          <p className="admin-lead-name">{original.name}</p>
          <p className="admin-lead-contact">
            <a href={`tel:${original.phone.replace(/\s+/g, "")}`}>
              {original.phone}
            </a>
            {original.email ? (
              <>
                <span aria-hidden="true"> · </span>
                <a href={`mailto:${original.email}`}>{original.email}</a>
              </>
            ) : null}
          </p>
        </div>
        <div className="admin-lead-meta">
          <span className={`admin-status admin-status-${original.status}`}>
            {LEAD_STATUS_LABEL[original.status]}
          </span>
          <time dateTime={original.createdAt}>
            {new Date(original.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
        </div>
      </div>

      {original.message && (
        <p className="admin-lead-message">{original.message}</p>
      )}

      {/* Repeats are shown, not hidden. Someone asking twice is the most
          qualified lead on the page. */}
      {repeats.length > 0 && (
        <div className="admin-repeats">
          <p className="label">
            Asked again {repeats.length} {repeats.length === 1 ? "time" : "times"}
          </p>
          <ul>
            {repeats.map((repeat) => (
              <li key={repeat.id}>
                <time dateTime={repeat.createdAt}>
                  {new Date(repeat.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </time>
                <span className="label muted"> · via {repeat.source}</span>
                {repeat.message && <span> — {repeat.message}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
