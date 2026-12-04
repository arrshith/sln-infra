import type { Metadata } from "next";
import type { Project, Seo } from "./content";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.slninfra.in"
).replace(/\/$/, "");

/**
 * One builder for every page's metadata, so titles, canonicals and social cards
 * are constructed the same way everywhere and can never drift.
 *
 * `seo` is the per-record override SLN will eventually edit — title, meta
 * description, focus keyword, social title/description/image. Anything they
 * have not set falls back to the page's own copy rather than to a placeholder,
 * so a record with no SEO fields still ships correct, meaningful metadata.
 */
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image = "/images/nidhi-palms.webp",
  seo?: Seo,
): Metadata {
  const finalTitle = seo?.title ?? title;
  const finalDescription = seo?.description ?? description;
  const ogTitle = seo?.ogTitle ?? finalTitle;
  const ogDescription = seo?.ogDescription ?? finalDescription;
  const ogImage = seo?.ogImage ?? image;

  return {
    title: { absolute: `${finalTitle} | SLN Infra` },
    description: finalDescription,
    alternates: { canonical: path },
    // The focus keyword is an editorial aid for whoever writes the copy, not a
    // ranking signal — search engines ignore the keywords meta. It is carried
    // here so the eventual admin can round-trip it, and nothing more.
    keywords: seo?.focusKeyword ? [seo.focusKeyword] : undefined,
    openGraph: {
      title: `${ogTitle} | SLN Infra`,
      description: ogDescription,
      url: path,
      type: "website",
      siteName: "SLN Infra",
      locale: "en_IN",
      images: [{ url: ogImage, alt: ogTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${ogTitle} | SLN Infra`,
      description: ogDescription,
      images: [ogImage],
    },
  };
}

/** A project's metadata, derived from its record and overridable via `seo`. */
export function projectMetadata(project: Project): Metadata {
  return pageMetadata(
    `${project.name} — ${project.location}`,
    project.description,
    `/projects/${project.slug}`,
    project.image,
    project.seo,
  );
}

/**
 * The same metadata, with any override the team has saved in the admin applied
 * on top.
 *
 * Pages call this from `generateMetadata` rather than exporting a constant, and
 * that does not make them dynamic: reading the override is a file read, not a
 * request-time API, so every page is still prerendered at build. Saving an
 * override in the admin calls `revalidatePath`, which is what makes the change
 * appear without a deploy.
 *
 * Precedence, narrowest first: the admin override, then the `seo` field on the
 * record, then the page's own copy. Anything the editor leaves blank falls
 * through rather than blanking the tag — an empty description saved by accident
 * should not strip the page's real one.
 */
export async function resolveMetadata(
  base: Metadata,
  path: string,
): Promise<Metadata> {
  const { seoStore } = await import("./admin/seo-store");
  const store = seoStore();
  if (!store) return base;

  const override = await store.get(path).catch(() => null);
  if (!override) return base;

  const title = override.title?.trim();
  const description = override.description?.trim();
  const ogTitle = override.ogTitle?.trim() || title;
  const ogDescription = override.ogDescription?.trim() || description;
  const ogImage = override.ogImage?.trim();

  return {
    ...base,
    ...(title ? { title: { absolute: `${title} | SLN Infra` } } : {}),
    ...(description ? { description } : {}),
    ...(override.focusKeyword?.trim()
      ? { keywords: [override.focusKeyword.trim()] }
      : {}),
    openGraph: {
      ...base.openGraph,
      ...(ogTitle ? { title: `${ogTitle} | SLN Infra` } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(ogImage ? { images: [{ url: ogImage, alt: ogTitle ?? "" }] } : {}),
    },
    twitter: {
      ...base.twitter,
      ...(ogTitle ? { title: `${ogTitle} | SLN Infra` } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

/**
 * Every path the SEO editor offers. Project pages are expanded from the content
 * layer so a new community appears in the editor the moment it is added, rather
 * than when somebody remembers to update a list.
 */
export function editablePaths(projectSlugs: string[]): {
  path: string;
  label: string;
}[] {
  return [
    { path: "/", label: "Home" },
    { path: "/projects", label: "All communities" },
    { path: "/projects/completed", label: "Completed communities" },
    { path: "/projects/ongoing", label: "Ongoing communities" },
    { path: "/projects/upcoming", label: "Upcoming communities" },
    ...projectSlugs.map((slug) => ({
      path: `/projects/${slug}`,
      label: `Community — ${slug}`,
    })),
    { path: "/about", label: "About" },
    { path: "/contact", label: "Contact" },
    { path: "/careers", label: "Careers" },
    { path: "/blog", label: "Journal" },
    { path: "/channel-partners", label: "Channel partners" },
  ];
}
