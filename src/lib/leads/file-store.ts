import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { LeadFilter, LeadRepository } from "./repository";
import type { Lead, LeadStatus } from "./types";

/**
 * A `LeadRepository` backed by one JSON file. Development only.
 *
 * It exists for the same reason `lib/admin/store.ts` has one: the inbox, the
 * grouping and the duplicate handling can all be built and exercised before a
 * database is provisioned, against the interface the database will implement.
 *
 * It carries the same warnings, and they matter more here. These rows are other
 * people's names, phone numbers and email addresses. There is no encryption at
 * rest, no backup, no access control beyond the filesystem, and no retention
 * policy. `registerFileLeadStore()` refuses to run in production without an
 * explicit opt-in for exactly that reason.
 *
 * Writes are serialised through a queue so two enquiries arriving together
 * cannot erase one another — the failure this same pattern had in the admin
 * store, found by two test workers signing in at once. That fixes one process.
 * Two processes sharing a file cannot be fixed here, which is the database's
 * job.
 */
export class FileLeadStore implements LeadRepository {
  private readonly file: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(file: string) {
    this.file = file;
  }

  private async read(): Promise<Lead[]> {
    try {
      const raw = await readFile(this.file, "utf8");
      const parsed = JSON.parse(raw) as { leads?: Lead[] };
      return parsed.leads ?? [];
    } catch {
      return [];
    }
  }

  private mutate<T>(change: (leads: Lead[]) => T): Promise<T> {
    const run = this.queue.then(async () => {
      const leads = await this.read();
      const result = change(leads);
      await mkdir(dirname(this.file), { recursive: true });
      await writeFile(this.file, JSON.stringify({ leads }, null, 2), "utf8");
      return result;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  /**
   * The fingerprint is stored beside the lead rather than recomputed on read:
   * the rule that produces it is configurable (`LEAD_DUPLICATE_RULE`), and a
   * lead must keep the identity it was filed under even if the rule changes
   * later. Recomputing would silently re-link historical leads.
   */
  async create(lead: Lead, fingerprint: string): Promise<Lead> {
    return this.mutate((leads) => {
      const stored = { ...lead, fingerprint } as Lead & { fingerprint: string };
      leads.push(stored);
      return lead;
    });
  }

  async findByFingerprint(fingerprint: string): Promise<Lead | null> {
    const leads = (await this.read()) as (Lead & { fingerprint?: string })[];
    // The earliest, so a chain of duplicates all point at one original rather
    // than at each other.
    const matches = leads
      .filter((l) => l.fingerprint === fingerprint)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return matches[0] ?? null;
  }

  async findById(id: string): Promise<Lead | null> {
    return (await this.read()).find((l) => l.id === id) ?? null;
  }

  async list(filter: LeadFilter = {}): Promise<Lead[]> {
    let leads = await this.read();
    if (filter.project) leads = leads.filter((l) => l.project === filter.project);
    if (filter.status) leads = leads.filter((l) => l.status === filter.status);
    if (filter.duplicates !== undefined)
      leads = leads.filter((l) => Boolean(l.duplicateOf) === filter.duplicates);
    leads = leads.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return filter.limit ? leads.slice(0, filter.limit) : leads;
  }

  async updateStatus(id: string, status: LeadStatus): Promise<Lead | null> {
    return this.mutate((leads) => {
      const lead = leads.find((l) => l.id === id);
      if (!lead) return null;
      lead.status = status;
      return lead;
    });
  }
}

export function defaultLeadFile(): string {
  return (
    process.env.LEAD_DATA_FILE || join(process.cwd(), ".admin-data", "leads.json")
  );
}
