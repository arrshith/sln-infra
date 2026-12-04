"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { seoStore } from "@/lib/admin/seo-store";
import { editablePaths } from "@/lib/metadata";
import { projects } from "@/lib/content";

/** Only paths the editor actually offers may be written. */
function allowed(path: string): boolean {
  return editablePaths(projects.map((p) => p.slug)).some((p) => p.path === path);
}

export type SeoState = { error?: string; saved?: string };

/**
 * Save an override and make it visible.
 *
 * `revalidatePath` is the half that makes this a publishing tool rather than a
 * database of good intentions: the public pages are prerendered, so without it
 * an edit would sit in the store until the next deploy. With it, the page is
 * regenerated and the new title is live in seconds — which is what "without a
 * deploy" has to mean.
 */
export async function saveSeo(
  _state: SeoState,
  formData: FormData,
): Promise<SeoState> {
  const { user } = await requireAdmin();

  const path = String(formData.get("path") ?? "");
  if (!allowed(path)) return { error: "That is not a page you can edit." };

  const field = (name: string, limit: number) => {
    const value = String(formData.get(name) ?? "").trim();
    return value.slice(0, limit);
  };

  const store = seoStore();
  if (!store)
    return {
      error:
        "No SEO store is configured, so there is nowhere to save this. Set ADMIN_ALLOW_FILE_STORE in development, or configure a database.",
    };

  await store.save({
    path,
    // Generous caps rather than strict ones: search engines truncate, they do
    // not reject, and a hard limit here would silently eat somebody's work.
    title: field("title", 200) || undefined,
    description: field("description", 400) || undefined,
    focusKeyword: field("focusKeyword", 120) || undefined,
    ogTitle: field("ogTitle", 200) || undefined,
    ogDescription: field("ogDescription", 400) || undefined,
    ogImage: field("ogImage", 500) || undefined,
    updatedAt: new Date().toISOString(),
    updatedBy: user.email,
  });

  revalidatePath(path);
  redirect(`/admin/seo?path=${encodeURIComponent(path)}&saved=1`);
}

/** Remove an override, putting the page back to the metadata written in code. */
export async function clearSeo(formData: FormData): Promise<void> {
  await requireAdmin();
  const path = String(formData.get("path") ?? "");
  if (!allowed(path)) return;

  const store = seoStore();
  if (!store) return;

  await store.remove(path);
  revalidatePath(path);
  redirect(`/admin/seo?path=${encodeURIComponent(path)}&cleared=1`);
}
