import type { Lead, LeadStatus } from "./types";
import { FileLeadStore, defaultLeadFile } from "./file-store";

/**
 * The storage boundary.
 *
 * Everything above this line — normalisation, duplicate detection, the service
 * pipeline — is written against this interface and knows nothing about where
 * leads end up. That is the whole point: when SLN chooses a database, one
 * adapter implements these five methods and nothing else changes.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * PRODUCTION CONFIGURATION STILL REQUIRED
 *
 * No adapter is registered. `getRepository()` returns null, the service
 * reports `persisted: false`, and the enquiry route continues to rely on the
 * external webhook exactly as it did before. Nothing pretends otherwise, and
 * no enquiry is silently dropped into a store that does not exist.
 *
 * To connect one:
 *   1. Implement `LeadRepository` (Postgres/Prisma, Supabase, Dynamo — the
 *      interface does not care).
 *   2. Register it from `getRepository()` behind an environment check.
 *   3. Index `fingerprint` — duplicate detection is a lookup on it.
 *   4. Set retention and access controls; leads are personal data.
 * ─────────────────────────────────────────────────────────────────────────
 */
export interface LeadRepository {
  create(lead: Lead, fingerprint: string): Promise<Lead>;
  /** The earliest lead sharing this fingerprint, if any. */
  findByFingerprint(fingerprint: string): Promise<Lead | null>;
  findById(id: string): Promise<Lead | null>;
  list(filter?: LeadFilter): Promise<Lead[]>;
  updateStatus(id: string, status: LeadStatus): Promise<Lead | null>;
}

export type LeadFilter = {
  project?: string;
  status?: LeadStatus;
  /** Only leads that were flagged as duplicates, or only those that were not. */
  duplicates?: boolean;
  limit?: number;
};

/**
 * Returns the configured adapter, or null when none is registered.
 *
 * Callers must treat null as "not stored" and say so — never as success.
 */
let registered: LeadRepository | null = null;

/**
 * The repository this deployment uses, or null when enquiries are not stored
 * at all and the webhook is the only destination.
 *
 * The development file store is opt-in and refuses production without
 * `LEAD_ALLOW_FILE_STORE`. These rows are other people's contact details; the
 * failure mode of shipping that store by accident is a file of them sitting
 * unencrypted and unbacked-up on whatever disk the server happens to have.
 */
export function getRepository(): LeadRepository | null {
  if (registered) return registered;

  // In development the store is simply on: `npm run dev` should give a working
  // admin with a working inbox, not a screen explaining which environment
  // variables are missing. Production is where the gate matters.
  if (process.env.NODE_ENV !== "production") {
    registered = new FileLeadStore(defaultLeadFile());
    return registered;
  }

  if (!process.env.LEAD_ALLOW_FILE_STORE) return null;

  if (!process.env.ADMIN_ALLOW_FILE_STORE)
    throw new Error(
      "LEAD_ALLOW_FILE_STORE is set in production without " +
        "ADMIN_ALLOW_FILE_STORE. The JSON lead store has no encryption at " +
        "rest, no backups and no retention policy, and it holds enquirers' " +
        "names, phone numbers and email addresses. Configure a database.",
    );

  registered = new FileLeadStore(defaultLeadFile());
  return registered;
}

/** Tests and scripts swap the repository without touching the environment. */
export function setRepository(repository: LeadRepository | null): void {
  registered = repository;
}

/** Whether leads are durably stored in this deployment. */
export function hasPersistence(): boolean {
  return getRepository() !== null;
}
