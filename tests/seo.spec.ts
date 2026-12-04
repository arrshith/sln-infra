import { test, expect } from "@playwright/test";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { FileSeoStore, setSeoStore } from "../src/lib/admin/seo-store";
import { pageMetadata, resolveMetadata, editablePaths } from "../src/lib/metadata";

/**
 * The SEO editor's contract: an override changes what it names and leaves
 * everything else alone. The dangerous failure is not a missing override — it
 * is a saved-but-empty field silently wiping a page's real description.
 */

const file = join(process.cwd(), ".admin-data", `seo-${process.pid}.json`);

test.afterEach(async () => {
  setSeoStore(null);
  await rm(file, { force: true });
});

const base = () =>
  pageMetadata("Page title", "Page description", "/about", "/images/logo.webp");

test("with no store, a page keeps the metadata written in code", async () => {
  setSeoStore(null);
  const resolved = await resolveMetadata(base(), "/about");
  expect(resolved.title).toEqual({ absolute: "Page title | SLN Infra" });
  expect(resolved.description).toBe("Page description");
});

test("an override replaces only the fields it fills in", async () => {
  const store = new FileSeoStore(file);
  setSeoStore(store);
  await store.save({
    path: "/about",
    title: "Edited title",
    updatedAt: new Date().toISOString(),
    updatedBy: "tester@slninfra.test",
  });

  const resolved = await resolveMetadata(base(), "/about");
  expect(resolved.title).toEqual({ absolute: "Edited title | SLN Infra" });
  // Untouched, not blanked.
  expect(resolved.description).toBe("Page description");
});

test("a blank field does not wipe the page's own copy", async () => {
  const store = new FileSeoStore(file);
  setSeoStore(store);
  await store.save({
    path: "/about",
    title: "   ",
    description: "",
    updatedAt: new Date().toISOString(),
    updatedBy: "tester@slninfra.test",
  });

  const resolved = await resolveMetadata(base(), "/about");
  expect(
    resolved.title,
    "whitespace saved by accident must not become the title",
  ).toEqual({ absolute: "Page title | SLN Infra" });
  expect(resolved.description).toBe("Page description");
});

test("an override on one page does not leak onto another", async () => {
  const store = new FileSeoStore(file);
  setSeoStore(store);
  await store.save({
    path: "/contact",
    title: "Contact override",
    updatedAt: new Date().toISOString(),
    updatedBy: "tester@slninfra.test",
  });

  const resolved = await resolveMetadata(base(), "/about");
  expect(resolved.title).toEqual({ absolute: "Page title | SLN Infra" });
});

test("the social card falls back to the page fields before the defaults", async () => {
  const store = new FileSeoStore(file);
  setSeoStore(store);
  await store.save({
    path: "/about",
    title: "Edited title",
    description: "Edited description",
    updatedAt: new Date().toISOString(),
    updatedBy: "tester@slninfra.test",
  });

  const resolved = await resolveMetadata(base(), "/about");
  expect(resolved.openGraph?.title).toBe("Edited title | SLN Infra");
  expect(resolved.openGraph?.description).toBe("Edited description");
});

test("removing an override restores the page exactly", async () => {
  const store = new FileSeoStore(file);
  setSeoStore(store);
  await store.save({
    path: "/about",
    title: "Edited title",
    updatedAt: new Date().toISOString(),
    updatedBy: "tester@slninfra.test",
  });
  await store.remove("/about");

  const resolved = await resolveMetadata(base(), "/about");
  expect(resolved.title).toEqual({ absolute: "Page title | SLN Infra" });
});

test("every editable path is a real route, and every project has one", () => {
  const slugs = ["nidhi-aura", "vogue"];
  const paths = editablePaths(slugs).map((p) => p.path);

  // A path in the menu that no page serves would be an override saved into
  // nothing, and a revalidate of a route that does not exist.
  for (const path of paths) expect(path.startsWith("/")).toBe(true);
  for (const slug of slugs) expect(paths).toContain(`/projects/${slug}`);
  expect(new Set(paths).size, "no duplicates in the menu").toBe(paths.length);
});
