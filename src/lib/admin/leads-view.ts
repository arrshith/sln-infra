import { projects } from "@/lib/content";
import { getRepository } from "@/lib/leads/repository";
import type { Lead } from "@/lib/leads/types";

/**
 * Arranging leads the way the brief asks for them: "separate sections for each
 * ongoing and upcoming project, and duplicate leads segregated".
 *
 * Two decisions worth stating, because both could reasonably have gone the
 * other way:
 *
 *  - **Every project gets a section, not only ongoing and upcoming ones.** No
 *    project in the content layer has a stage set yet, so filtering by stage
 *    today would produce an inbox with nothing in it. Sections are ordered by
 *    stage once stages exist, and a project without one still appears rather
 *    than vanishing along with its enquiries.
 *
 *  - **"Segregated" means grouped, not hidden.** A repeat enquiry sits under
 *    the first one it matched, in the same section, marked. It is never filed
 *    away somewhere nobody looks: the second time a person asks is a fact about
 *    how interested they are, and a sales team that never sees it loses the
 *    most qualified lead they have.
 */

export type LeadGroup = {
  /** The first enquiry from this person, for this project. */
  original: Lead;
  /** Later enquiries that matched it, oldest first. */
  repeats: Lead[];
};

export type LeadSection = {
  /** Project slug, or null for enquiries that named no community. */
  projectSlug: string | null;
  title: string;
  /** e.g. "Varthur, Bengaluru" — absent for the unassigned section. */
  location?: string;
  stage?: string;
  groups: LeadGroup[];
  /** Every lead in the section, repeats included. */
  total: number;
  /** How many arrived in the last seven days. */
  recent: number;
};

export type LeadsView = {
  sections: LeadSection[];
  total: number;
  /** True when nothing is storing leads, which is not the same as having none. */
  persistence: boolean;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Stage order first, then the order projects are listed in the content layer. */
const STAGE_ORDER: Record<string, number> = {
  ongoing: 0,
  upcoming: 1,
  completed: 2,
};

export async function buildLeadsView(): Promise<LeadsView> {
  const repository = getRepository();
  if (!repository) return { sections: [], total: 0, persistence: false };

  const leads = await repository.list();
  const since = Date.now() - WEEK_MS;

  const byProject = new Map<string | null, Lead[]>();
  for (const lead of leads) {
    const key = lead.project ?? null;
    const bucket = byProject.get(key);
    if (bucket) bucket.push(lead);
    else byProject.set(key, [lead]);
  }

  const sections: LeadSection[] = [];

  for (const project of projects) {
    const own = byProject.get(project.slug) ?? [];
    byProject.delete(project.slug);
    sections.push({
      projectSlug: project.slug,
      title: project.name,
      location: `${project.location}, ${project.city}`,
      stage: project.stage,
      groups: group(own),
      total: own.length,
      recent: own.filter((l) => Date.parse(l.createdAt) >= since).length,
    });
  }

  // Anything left named a project that is no longer in the content layer, plus
  // the enquiries that named none. Neither may be dropped: they are real people
  // waiting for a call.
  const leftovers = [...byProject.entries()].flatMap(([, list]) => list);
  if (leftovers.length || !sections.length) {
    sections.push({
      projectSlug: null,
      title: "No community named",
      groups: group(leftovers),
      total: leftovers.length,
      recent: leftovers.filter((l) => Date.parse(l.createdAt) >= since).length,
    });
  }

  sections.sort((a, b) => {
    const stage = (s?: string) => (s ? (STAGE_ORDER[s] ?? 3) : 3);
    return stage(a.stage) - stage(b.stage);
  });

  return { sections, total: leads.length, persistence: true };
}

/**
 * Repeats sit under the enquiry they matched. A repeat whose original is not in
 * the same section — it named a different project, say — is promoted to a group
 * of its own rather than orphaned, because the alternative is a lead that is in
 * the store but on nobody's screen.
 */
function group(leads: Lead[]): LeadGroup[] {
  const byId = new Map(leads.map((l) => [l.id, l]));
  const groups = new Map<string, LeadGroup>();
  const ordered = [...leads].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );

  for (const lead of ordered) {
    const anchorId =
      lead.duplicateOf && byId.has(lead.duplicateOf) ? lead.duplicateOf : lead.id;
    const existing = groups.get(anchorId);
    if (!existing) {
      groups.set(anchorId, { original: lead, repeats: [] });
      continue;
    }
    existing.repeats.push(lead);
  }

  // Newest conversation first: a group is as recent as its latest enquiry.
  return [...groups.values()].sort((a, b) => {
    const latest = (g: LeadGroup) =>
      g.repeats.length ? g.repeats[g.repeats.length - 1].createdAt : g.original.createdAt;
    return latest(b).localeCompare(latest(a));
  });
}
