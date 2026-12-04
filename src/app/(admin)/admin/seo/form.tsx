"use client";

import { useActionState, useState } from "react";
import { saveSeo, type SeoState } from "./actions";
import type { SeoOverride } from "@/lib/admin/seo-store";

/**
 * The editor. The one genuinely useful thing Yoast and Rank Math do — telling
 * you, as you type, whether the text will survive being shown in a search
 * result — is reproduced here as a live length reading. The rest of what those
 * plugins add is scoring theatre.
 *
 * The limits are guidance, not enforcement: search engines truncate rather than
 * reject, so a long title is a judgement call, not an error worth blocking a
 * save over.
 */
const LIMITS = { title: 60, description: 160 } as const;

function Counter({ value, limit }: { value: string; limit: number }) {
  const length = value.trim().length;
  const state = length === 0 ? "empty" : length > limit ? "over" : "ok";
  return (
    <span className="seo-counter" data-state={state}>
      {length} / {limit}
      {state === "over" ? " — likely to be truncated" : ""}
    </span>
  );
}

export function SeoForm({
  path,
  label,
  override,
}: {
  path: string;
  label: string;
  override: SeoOverride | null;
}) {
  const [state, action, pending] = useActionState<SeoState, FormData>(saveSeo, {});
  const [title, setTitle] = useState(override?.title ?? "");
  const [description, setDescription] = useState(override?.description ?? "");

  return (
    <form action={action} className="admin-form seo-form">
      <input type="hidden" name="path" value={path} />

      <div className="admin-field">
        <label htmlFor="title">
          Title <Counter value={title} limit={LIMITS.title} />
        </label>
        <input
          id="title"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Leave blank to use the page's own title"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="description">
          Meta description <Counter value={description} limit={LIMITS.description} />
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Leave blank to use the page's own description"
        />
      </div>

      <div className="admin-field">
        <label htmlFor="focusKeyword">Focus keyword</label>
        <input
          id="focusKeyword"
          name="focusKeyword"
          defaultValue={override?.focusKeyword ?? ""}
          placeholder="e.g. villas in Varthur"
        />
        <p className="seo-note">
          A note for whoever writes this page. Search engines have ignored the
          keywords tag for years, so this changes nothing about ranking — it is
          here so the intent travels with the page.
        </p>
      </div>

      <details className="seo-social">
        <summary>Social sharing card</summary>
        <div className="admin-field">
          <label htmlFor="ogTitle">Share title</label>
          <input
            id="ogTitle"
            name="ogTitle"
            defaultValue={override?.ogTitle ?? ""}
            placeholder="Defaults to the title above"
          />
        </div>
        <div className="admin-field">
          <label htmlFor="ogDescription">Share description</label>
          <textarea
            id="ogDescription"
            name="ogDescription"
            rows={2}
            defaultValue={override?.ogDescription ?? ""}
            placeholder="Defaults to the description above"
          />
        </div>
        <div className="admin-field">
          <label htmlFor="ogImage">Share image path</label>
          <input
            id="ogImage"
            name="ogImage"
            defaultValue={override?.ogImage ?? ""}
            placeholder="/images/nidhi-palms.webp"
          />
        </div>
      </details>

      {state.error ? (
        <p className="admin-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="seo-actions">
        <button className="button button-dark" type="submit" disabled={pending}>
          <span>{pending ? "Saving…" : "Save " + label}</span>
        </button>
        <p className="seo-note">
          Saving republishes the page, so the change is live in seconds.
        </p>
      </div>
    </form>
  );
}
