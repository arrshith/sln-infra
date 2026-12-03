import { projects, type Project, type ProjectStage } from "./content";

/**
 * One place that knows how to pick projects out of the content layer, so a
 * listing page, the homepage index and the sitemap can never drift apart on
 * what "ongoing" or "related" means.
 */

export const STAGES: ProjectStage[] = ["completed", "ongoing", "upcoming"];

/** Human-readable stage names, for headings and filters. */
export const STAGE_LABEL: Record<ProjectStage, string> = {
  completed: "Completed",
  ongoing: "Ongoing",
  upcoming: "Upcoming",
};

export function bySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function byStage(stage: ProjectStage): Project[] {
  return projects.filter((project) => project.stage === stage);
}

/**
 * Projects in the same city first, topped up from the rest — used for "more
 * places" at the foot of a project page.
 */
export function related(project: Project, count = 2): Project[] {
  const sameCity = projects.filter(
    (other) => other.slug !== project.slug && other.city === project.city,
  );
  const rest = projects.filter(
    (other) => other.slug !== project.slug && other.city !== project.city,
  );
  return [...sameCity, ...rest].slice(0, count);
}
