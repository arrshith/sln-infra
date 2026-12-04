import { test, expect } from "@playwright/test";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { FileLeadStore } from "../src/lib/leads/file-store";
import type { Lead } from "../src/lib/leads/types";

/**
 * The inbox's job, in the brief's words: "separate sections for each project,
 * and duplicate leads segregated". These test the arrangement, which is where
 * the requirement actually lives — a lead that is stored but on nobody's screen
 * is a lead nobody rings back.
 */

const file = join(process.cwd(), ".admin-data", `inbox-${process.pid}.json`);

function lead(over: Partial<Lead> & { id: string }): Lead {
  return {
    name: "Someone",
    phone: "+91 90000 00000",
    email: "someone@example.com",
    phoneKey: "9000000000",
    emailKey: "someone@example.com",
    source: "project",
    status: "new",
    consent: true,
    createdAt: "2026-09-01T10:00:00.000Z",
    ...over,
  };
}

test.afterEach(async () => {
  await rm(file, { force: true });
});

test("stores a lead and finds it again by fingerprint", async () => {
  const store = new FileLeadStore(file);
  await store.create(lead({ id: "a" }), "fp-1");

  expect((await store.findByFingerprint("fp-1"))?.id).toBe("a");
  expect(await store.findByFingerprint("fp-unknown")).toBeNull();
});

test("returns the earliest match, so repeats chain to one original", async () => {
  const store = new FileLeadStore(file);
  // Written out of order on purpose: recency of insertion must not decide it.
  await store.create(lead({ id: "second", createdAt: "2026-09-05T10:00:00.000Z" }), "fp");
  await store.create(lead({ id: "first", createdAt: "2026-09-01T10:00:00.000Z" }), "fp");

  expect(
    (await store.findByFingerprint("fp"))?.id,
    "a third enquiry must link to the original, not to the previous repeat",
  ).toBe("first");
});

test("filters by project, status and duplicate-ness", async () => {
  const store = new FileLeadStore(file);
  await store.create(lead({ id: "a", project: "nidhi-aura" }), "f1");
  await store.create(lead({ id: "b", project: "vogue", status: "booked" }), "f2");
  await store.create(lead({ id: "c", project: "nidhi-aura", duplicateOf: "a" }), "f1");

  expect((await store.list({ project: "nidhi-aura" })).map((l) => l.id).sort()).toEqual(["a", "c"]);
  expect((await store.list({ status: "booked" })).map((l) => l.id)).toEqual(["b"]);
  expect((await store.list({ duplicates: true })).map((l) => l.id)).toEqual(["c"]);
  expect((await store.list({ duplicates: false })).map((l) => l.id).sort()).toEqual(["a", "b"]);
});

test("concurrent writes do not erase one another", async () => {
  const store = new FileLeadStore(file);
  // The failure this guards against is real: the admin store lost an account
  // this way, to two test workers signing in at once.
  await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      store.create(lead({ id: `lead-${i}` }), `fp-${i}`),
    ),
  );

  const stored = await store.list();
  expect(stored).toHaveLength(12);
  expect(new Set(stored.map((l) => l.id)).size).toBe(12);
});

test("updates a status, and reports honestly on an unknown id", async () => {
  const store = new FileLeadStore(file);
  await store.create(lead({ id: "a" }), "fp");

  expect((await store.updateStatus("a", "contacted"))?.status).toBe("contacted");
  expect((await store.findById("a"))?.status).toBe("contacted");
  expect(await store.updateStatus("does-not-exist", "contacted")).toBeNull();
});
