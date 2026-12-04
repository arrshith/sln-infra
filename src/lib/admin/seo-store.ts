import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/**
 * Per-page SEO overrides, editable without a deploy.
 *
 * The brief asks for "easy to use plugins for SEO and meta tags, meta
 * description and focus keywords (rank-math / Yoast)". Those are WordPress
 * plugins and there is no WordPress here, so this is the same job done
 * directly: one record per URL path, holding what a person may want to change
 * between deploys.
 *
 * What it deliberately does not do is let anyone edit *anything*. The record is
 * a fixed set of fields; a free-form "custom head HTML" box is how a marketing
 * tool becomes a way to inject script tags into every page on the site.
 */

export type SeoOverride = {
  /** The path it applies to, e.g. "/" or "/projects/nidhi-aura". */
  path: string;
  title?: string;
  description?: string;
  /**
   * An editorial aid for whoever writes the copy. Search engines have ignored
   * the keywords meta for years; this is carried so the field round-trips and
   * the writer can see what the page was meant to be about. It is not a
   * ranking signal and is not presented as one.
   */
  focusKeyword?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  /** Who last changed it, and when — so an odd title has an author. */
  updatedAt: string;
  updatedBy: string;
};

export interface SeoStore {
  get(path: string): Promise<SeoOverride | null>;
  list(): Promise<SeoOverride[]>;
  save(override: SeoOverride): Promise<SeoOverride>;
  remove(path: string): Promise<void>;
}

export class FileSeoStore implements SeoStore {
  private readonly file: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(file: string) {
    this.file = file;
  }

  private async read(): Promise<SeoOverride[]> {
    try {
      const raw = await readFile(this.file, "utf8");
      return (JSON.parse(raw) as { overrides?: SeoOverride[] }).overrides ?? [];
    } catch {
      return [];
    }
  }

  private mutate<T>(change: (list: SeoOverride[]) => T): Promise<T> {
    const run = this.queue.then(async () => {
      const list = await this.read();
      const result = change(list);
      await mkdir(dirname(this.file), { recursive: true });
      await writeFile(this.file, JSON.stringify({ overrides: list }, null, 2), "utf8");
      return result;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  async get(path: string) {
    return (await this.read()).find((o) => o.path === path) ?? null;
  }

  async list() {
    return (await this.read()).sort((a, b) => a.path.localeCompare(b.path));
  }

  async save(override: SeoOverride) {
    return this.mutate((list) => {
      const index = list.findIndex((o) => o.path === override.path);
      if (index >= 0) list[index] = override;
      else list.push(override);
      return override;
    });
  }

  async remove(path: string) {
    await this.mutate((list) => {
      const index = list.findIndex((o) => o.path === path);
      if (index >= 0) list.splice(index, 1);
    });
  }
}

let cached: SeoStore | null = null;

/**
 * Unlike leads and admin users, an absent store here is not a problem worth
 * shouting about: with no overrides every page falls back to the metadata
 * written in code, which is correct and already good. So this returns a store
 * when one is configured and null otherwise, and nothing breaks either way.
 */
export function seoStore(): SeoStore | null {
  if (cached) return cached;
  // Same rule as the admin and lead stores: available in development without
  // ceremony, opt-in in production. Three subtly different gates is how a
  // developer ends up staring at a read-only screen with no idea why.
  if (
    process.env.NODE_ENV === "production" &&
    !process.env.SEO_OVERRIDES_FILE &&
    !process.env.ADMIN_ALLOW_FILE_STORE
  )
    return null;
  cached = new FileSeoStore(
    process.env.SEO_OVERRIDES_FILE ||
      join(process.cwd(), ".admin-data", "seo.json"),
  );
  return cached;
}

export function setSeoStore(store: SeoStore | null): void {
  cached = store;
}
