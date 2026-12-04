import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { seoStore } from "@/lib/admin/seo-store";
import { editablePaths } from "@/lib/metadata";
import { projects } from "@/lib/content";
import { signOut } from "../actions";
import { clearSeo } from "./actions";
import { SeoForm } from "./form";

export const dynamic = "force-dynamic";

/**
 * Editing what search engines and shared links show, without a deploy.
 *
 * Only the paths `editablePaths` lists can be written, and the action checks
 * that again on the server — the list here is a menu, not the guard.
 */
export default async function SeoPage({
  searchParams,
}: {
  searchParams: Promise<{ path?: string; saved?: string; cleared?: string }>;
}) {
  const { user } = await requireAdmin();
  const { path, saved, cleared } = await searchParams;

  const pages = editablePaths(projects.map((p) => p.slug));
  const store = seoStore();
  const overrides = store ? await store.list() : [];
  const edited = new Set(overrides.map((o) => o.path));

  const selected = pages.find((p) => p.path === path) ?? null;
  const override = selected
    ? (overrides.find((o) => o.path === selected.path) ?? null)
    : null;

  return (
    <main className="admin-shell">
      <header className="admin-bar">
        <div>
          <p className="label muted">
            <Link href="/admin">Dashboard</Link> · SEO
          </p>
          <h1>Titles and descriptions</h1>
        </div>
        <div className="admin-who">
          <p>
            {user.name} <span className="label muted">· {user.role}</span>
          </p>
          <form action={signOut}>
            <button className="admin-signout" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {!store ? (
        <section className="admin-panel admin-notice">
          <h2>Nowhere to save</h2>
          <p>
            No SEO store is configured, so edits cannot be kept. Every page is
            using the metadata written in code, which is correct — this screen is
            read-only until a store exists.
          </p>
        </section>
      ) : null}

      {saved ? (
        <p className="admin-saved" role="status">
          Saved and republished.
        </p>
      ) : null}
      {cleared ? (
        <p className="admin-saved" role="status">
          Override removed — the page is back to its own metadata.
        </p>
      ) : null}

      <div className="seo-layout">
        <nav className="seo-list" aria-label="Pages">
          {pages.map((page) => (
            <Link
              key={page.path}
              href={`/admin/seo?path=${encodeURIComponent(page.path)}`}
              className="seo-list-item"
              aria-current={page.path === selected?.path ? "true" : undefined}
            >
              <span>{page.label}</span>
              {edited.has(page.path) ? (
                <span className="seo-edited">edited</span>
              ) : null}
            </Link>
          ))}
        </nav>

        <section className="seo-editor">
          {!selected ? (
            <p className="muted">
              Choose a page. Anything left blank falls back to the metadata the
              page already ships with, so an override only changes what you
              actually fill in.
            </p>
          ) : (
            <>
              <div className="admin-section-head">
                <div>
                  <h2>{selected.label}</h2>
                  <p className="label muted">{selected.path}</p>
                </div>
                {override ? (
                  <form action={clearSeo}>
                    <input type="hidden" name="path" value={selected.path} />
                    <button className="admin-signout" type="submit">
                      Remove override
                    </button>
                  </form>
                ) : null}
              </div>

              {override ? (
                <p className="seo-note">
                  Last changed by {override.updatedBy} on{" "}
                  {new Date(override.updatedAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  .
                </p>
              ) : null}

              <SeoForm
                key={selected.path}
                path={selected.path}
                label={selected.label}
                override={override}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
