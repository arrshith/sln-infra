import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { buildLeadsView } from "@/lib/admin/leads-view";
import { signOut } from "./actions";

export const dynamic = "force-dynamic";

/**
 * The shell. The authorization check is here, in the page, next to what it
 * protects — `src/proxy.ts` only spares a signed-out visitor the flash of a
 * screen they cannot use.
 */
export default async function AdminHome() {
  const { user } = await requireAdmin();
  const view = await buildLeadsView();

  return (
    <main className="admin-shell">
      <header className="admin-bar">
        <div>
          <p className="label muted">SLN Infra</p>
          <h1>Dashboard</h1>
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

      <section className="admin-panel">
        <div className="admin-section-head">
          <h2>Enquiries</h2>
          <p className="admin-tally">{view.persistence ? view.total : "—"}</p>
        </div>
        <p className="muted">
          {view.persistence
            ? "Grouped by the community they came from, with repeat enquiries kept with the first one rather than hidden."
            : "Not being stored in this deployment — every enquiry is still validated, tagged and forwarded to the configured webhook."}
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="admin-signout" href="/admin/leads">
            Open the inbox
          </Link>
        </p>
      </section>

      <section className="admin-panel">
        <div className="admin-section-head">
          <h2>Titles and descriptions</h2>
        </div>
        <p className="muted">
          Edit the title, meta description and focus keyword any page shows in
          search results and shared links. Saving republishes that page.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="admin-signout" href="/admin/seo">
            Open the SEO editor
          </Link>
        </p>
      </section>

      <section className="admin-panel">
        <h2>Still to build</h2>
        <ul className="admin-list">
          <li>Careers — post and close roles without a deploy</li>
          <li>Links to the team mailboxes</li>
        </ul>
      </section>
    </main>
  );
}
