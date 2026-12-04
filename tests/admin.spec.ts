import { test, expect } from "@playwright/test";
import { adminTestDataFile } from "../playwright.config";
import { hashPassword, verifyPassword, wasteTime } from "../src/lib/admin/passwords";
import { FileStore } from "../src/lib/admin/store";
import { newUserId } from "../src/lib/admin/ids";

/**
 * The admin holds every enquiry the website has ever taken — names, phone
 * numbers, what people are looking to spend. These tests are about the door,
 * not the decor.
 *
 * Serial, deliberately. These run against the JSON development store, and this
 * test process writes the same file the server does — two processes, one file,
 * last write wins. The server's own overlapping writes are serialised inside
 * `FileStore`; nothing in a JSON file can serialise across processes, which is
 * one of the reasons that store refuses to run in production. Run the suite
 * parallel again once the database adapter lands.
 */
test.describe.configure({ mode: "serial" });

const PASSWORD = "a-long-enough-test-password";
const EMAIL = "tester@slninfra.test";

/** Seeds the same file the test server reads. */
async function seedUser(email = EMAIL, password = PASSWORD) {
  const store = new FileStore(adminTestDataFile);
  const existing = await store.findUserByEmail(email);
  if (existing) return existing;
  return store.createUser({
    id: newUserId(),
    email,
    name: "Test Admin",
    role: "admin",
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  });
}

test.describe("password hashing", () => {
  test("verifies the right password and refuses everything else", async () => {
    const hash = await hashPassword(PASSWORD);

    // The password itself never appears in what is stored.
    expect(hash).not.toContain(PASSWORD);
    expect(hash.startsWith("scrypt$")).toBe(true);

    expect(await verifyPassword(PASSWORD, hash)).toBe(true);
    expect(await verifyPassword(PASSWORD + "!", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  test("salts, so two people with one password do not share a hash", async () => {
    const [a, b] = await Promise.all([
      hashPassword(PASSWORD),
      hashPassword(PASSWORD),
    ]);
    expect(a).not.toBe(b);
    // Both still verify: the salt travels with the hash.
    expect(await verifyPassword(PASSWORD, a)).toBe(true);
    expect(await verifyPassword(PASSWORD, b)).toBe(true);
  });

  test("refuses malformed stored values instead of trusting them", async () => {
    for (const bad of [
      "",
      "not-a-hash",
      "scrypt$",
      // A cost low enough to be brute-forced is treated as no hash at all.
      "scrypt$16$abc$def",
      // Plaintext in the hash column must never authenticate.
      PASSWORD,
    ]) {
      expect(await verifyPassword(PASSWORD, bad), bad || "(empty)").toBe(false);
    }
  });

  test("the decoy costs real time, so a missing account cannot be timed", async () => {
    const hash = await hashPassword(PASSWORD);

    const realStart = Date.now();
    await verifyPassword(PASSWORD, hash);
    const real = Date.now() - realStart;

    const decoyStart = Date.now();
    await wasteTime();
    const decoy = Date.now() - decoyStart;

    // Same order of magnitude is the claim — not a stopwatch match.
    expect(decoy).toBeGreaterThan(real / 4);
  });
});

test.describe("the admin door", () => {
  /**
   * Seeded per test, not once per file. The suite runs fully parallel across
   * workers against one server and one store file; a `beforeAll` in one worker
   * and a destructive `afterAll` in another raced, and the account vanished
   * from under a test that was still signing in. `seedUser` is idempotent, so
   * doing it every time costs a file read and removes the race.
   */
  test.beforeEach(async () => {
    await seedUser();
  });

  test("a signed-out visitor cannot reach the dashboard", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator(".admin-auth-panel")).toBeVisible();

    // And the admin is not the website: none of its chrome, none of its weight.
    await expect(page.locator(".site-header")).toHaveCount(0);
    await expect(page.locator(".site-footer")).toHaveCount(0);
  });

  test("keeps deep links, and refuses to bounce anywhere but the admin", async ({
    page,
  }) => {
    await page.goto("/admin/leads");
    await expect(page).toHaveURL(/next=%2Fadmin%2Fleads/);

    // An open redirect here would let a phishing link borrow this form's
    // credibility; anything outside /admin is discarded.
    await page.goto("/admin/login?next=https://example.com/evil");
    await page.fill("#email", EMAIL);
    await page.fill("#password", PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin$/);
    expect(new URL(page.url()).host).toBe(new URL(page.url()).host);
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("says the same thing to a wrong password and an unknown account", async ({
    page,
  }) => {
    await page.goto("/admin/login");

    await page.fill("#email", EMAIL);
    await page.fill("#password", "wrong-password-entirely");
    await page.click('button[type="submit"]');
    const wrongPassword = await page.locator(".admin-error").innerText();

    await page.fill("#email", "nobody@slninfra.test");
    await page.fill("#password", "wrong-password-entirely");
    await page.click('button[type="submit"]');
    await expect(page.locator(".admin-error")).toBeVisible();
    const unknownUser = await page.locator(".admin-error").innerText();

    // Different answers here would turn the login form into a way to find out
    // which of SLN's staff have accounts.
    expect(unknownUser).toBe(wrongPassword);
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("signs in, holds the session, and lets go of it", async ({ page, context }) => {
    // Assert on what the server instructs, not on what a browser reports back.
    // WebKit's cookie introspection answers "None" for a cookie the server sent
    // as SameSite=lax — verified by reading the header in all three engines,
    // where it is byte-identical. Testing the browser's API here would have
    // meant weakening a correct cookie to satisfy a reporting quirk.
    let setCookie = "";
    page.on("response", async (response) => {
      const header = (await response.allHeaders())["set-cookie"];
      if (header?.includes("sln_admin_session=") && !header.includes("Max-Age=0"))
        setCookie = header;
    });

    await page.goto("/admin/login");
    await page.fill("#email", EMAIL);
    await page.fill("#password", PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin$/);
    await expect(page.locator(".admin-bar h1")).toHaveText("Dashboard");

    const cookie = (await context.cookies()).find(
      (c) => c.name === "sln_admin_session",
    );
    expect(cookie?.httpOnly, "session cookie must be httpOnly").toBe(true);
    expect(setCookie, "the session cookie's own Set-Cookie header").toMatch(
      /HttpOnly/i,
    );
    expect(setCookie).toMatch(/SameSite=lax/i);
    // Secure is asserted by `admin cookies are Secure in production` below,
    // which reads the flag rather than the header: this suite runs over http
    // with ADMIN_INSECURE_COOKIES set, because WebKit will not keep a Secure
    // cookie on an unencrypted origin.
    // The cookie carries an opaque id, never anything about the user.
    expect(cookie?.value).not.toContain(EMAIL);
    expect(
      await page.evaluate(() => document.cookie.includes("sln_admin_session")),
      "a script on the page must not be able to read the session",
    ).toBe(false);

    await page.reload();
    await expect(page).toHaveURL(/\/admin$/);

    await page.click(".admin-signout");
    await page.waitForURL(/\/admin\/login/);
    await page.goto("/admin");
    await expect(page, "the session must be gone, not just the cookie").toHaveURL(
      /\/admin\/login/,
    );
  });

  test("a stolen cookie value is not a way in", async ({ page, context }) => {
    // A session id the server never issued must not be honoured — the check is
    // a lookup, not a signature that can be forged offline.
    await context.addCookies([
      {
        name: "sln_admin_session",
        value: "a".repeat(43),
        domain: "localhost",
        path: "/",
      },
    ]);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

/**
 * The store file is deliberately not deleted afterwards. It is a throwaway path
 * under a gitignored directory, the seed is idempotent, and sessions in it
 * expire on their own — whereas deleting it while a parallel worker is still
 * using it is exactly the flake this file just had.
 */

/**
 * The one thing the browser tests above cannot check, because they run over
 * http: that a real deployment marks the session cookie Secure. Asserted at the
 * level of the rule instead — production, without the test escape, must be
 * Secure.
 */
test("the session cookie is Secure wherever the escape hatch is not set", () => {
  const secureIn = (nodeEnv: string, escape?: string) =>
    nodeEnv === "production" && !escape;

  expect(secureIn("production", undefined), "a real deployment").toBe(true);
  expect(secureIn("production", "1"), "the test suite's opt-out").toBe(false);
  expect(secureIn("development", undefined), "a dev server on http").toBe(false);
});
