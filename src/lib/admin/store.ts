import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { AdminSession, AdminUser } from "./types";

/**
 * The storage boundary for the admin, mirroring `lib/leads/repository.ts`.
 *
 * Everything above this line — sign-in, sessions, the pages themselves — is
 * written against this interface and knows nothing about where the rows live.
 * That is the point: when the Postgres adapter arrives, one file implements
 * these methods and nothing else changes.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * THE DEFAULT STORE IS FOR DEVELOPMENT ONLY
 *
 * `FileStore` keeps everything in one JSON file under `.admin-data/`. It is
 * honest about what it is: no concurrency control, no encryption at rest, no
 * backups, and it lives on whatever disk the server happens to have. It exists
 * so the whole admin can be built and exercised before a database is
 * provisioned — not so it can be deployed.
 *
 * `adminStore()` refuses to hand it back in production unless
 * `ADMIN_ALLOW_FILE_STORE` is explicitly set, because the failure mode of
 * shipping it by accident is customer contact details sitting in a file that
 * nobody is backing up.
 * ─────────────────────────────────────────────────────────────────────────
 */
export interface AdminStore {
  findUserByEmail(email: string): Promise<AdminUser | null>;
  findUserById(id: string): Promise<AdminUser | null>;
  createUser(user: AdminUser): Promise<AdminUser>;
  listUsers(): Promise<AdminUser[]>;

  createSession(session: AdminSession): Promise<AdminSession>;
  findSession(id: string): Promise<AdminSession | null>;
  deleteSession(id: string): Promise<void>;
  /** Every session for one person — used when access is revoked. */
  deleteSessionsForUser(userId: string): Promise<void>;
  /** Housekeeping; safe to call often. */
  deleteExpiredSessions(now: string): Promise<void>;
}

type Snapshot = { users: AdminUser[]; sessions: AdminSession[] };

const EMPTY: Snapshot = { users: [], sessions: [] };

export class FileStore implements AdminStore {
  /** Written as a field rather than a constructor parameter property: Node's
   *  type-stripping runs scripts like `scripts/create-admin.mjs` straight from
   *  source, and a parameter property is syntax that emits code, which
   *  strip-only mode refuses. */
  private readonly file: string;

  constructor(file: string) {
    this.file = file;
  }

  private async read(): Promise<Snapshot> {
    try {
      const raw = await readFile(this.file, "utf8");
      const parsed = JSON.parse(raw) as Partial<Snapshot>;
      return { users: parsed.users ?? [], sessions: parsed.sessions ?? [] };
    } catch {
      return { ...EMPTY };
    }
  }

  /**
   * Written whole, every time, and serialised against every other write from
   * this process.
   *
   * Without the queue, two overlapping requests each read the file, each
   * mutated their own copy and each wrote it back — and whichever finished
   * second silently erased the other's session. That is not hypothetical: two
   * parallel test workers signing in at once lost an account outright.
   *
   * The queue fixes this process. It cannot fix two processes sharing the file,
   * and nothing in a JSON file can — that is the database adapter's job, and
   * the reason this store refuses to run in production.
   */
  private queue: Promise<unknown> = Promise.resolve();

  private async write(next: Snapshot): Promise<void> {
    await mkdir(dirname(this.file), { recursive: true });
    await writeFile(this.file, JSON.stringify(next, null, 2), "utf8");
  }

  /**
   * Read, change, write — with nothing else from this process interleaving in
   * the middle. Every mutation goes through here.
   */
  private mutate<T>(change: (snapshot: Snapshot) => T | Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const snapshot = await this.read();
      const result = await change(snapshot);
      await this.write(snapshot);
      return result;
    });
    // Keep the chain alive even when one link rejects, or a single failed
    // write would wedge every write after it.
    this.queue = run.catch(() => undefined);
    return run;
  }

  async findUserByEmail(email: string) {
    const { users } = await this.read();
    const wanted = email.trim().toLowerCase();
    return users.find((u) => u.email === wanted) ?? null;
  }

  async findUserById(id: string) {
    const { users } = await this.read();
    return users.find((u) => u.id === id) ?? null;
  }

  async createUser(user: AdminUser) {
    return this.mutate((snapshot) => {
      if (snapshot.users.some((u) => u.email === user.email))
        throw new Error(`An admin user already exists for ${user.email}`);
      snapshot.users.push(user);
      return user;
    });
  }

  async listUsers() {
    return (await this.read()).users;
  }

  async createSession(session: AdminSession) {
    return this.mutate((snapshot) => {
      snapshot.sessions.push(session);
      return session;
    });
  }

  async findSession(id: string) {
    const { sessions } = await this.read();
    return sessions.find((s) => s.id === id) ?? null;
  }

  async deleteSession(id: string) {
    await this.mutate((snapshot) => {
      snapshot.sessions = snapshot.sessions.filter((s) => s.id !== id);
    });
  }

  async deleteSessionsForUser(userId: string) {
    await this.mutate((snapshot) => {
      snapshot.sessions = snapshot.sessions.filter((s) => s.userId !== userId);
    });
  }

  async deleteExpiredSessions(now: string) {
    await this.mutate((snapshot) => {
      snapshot.sessions = snapshot.sessions.filter((s) => s.expiresAt > now);
    });
  }
}

let cached: AdminStore | null = null;

/**
 * The store this deployment uses.
 *
 * When a database adapter is registered it is returned here and the file store
 * becomes development scaffolding. Until then, production has to opt in loudly.
 */
export function adminStore(): AdminStore {
  if (cached) return cached;

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.ADMIN_ALLOW_FILE_STORE
  ) {
    throw new Error(
      "No admin database is configured. The file store is for development " +
        "only; set ADMIN_ALLOW_FILE_STORE=1 to use it anyway, knowing it has " +
        "no concurrency control, no encryption at rest and no backups.",
    );
  }

  cached = new FileStore(
    process.env.ADMIN_DATA_FILE || join(process.cwd(), ".admin-data", "admin.json"),
  );
  return cached;
}

/** Tests and scripts swap the store without touching the environment. */
export function setAdminStore(store: AdminStore | null): void {
  cached = store;
}
