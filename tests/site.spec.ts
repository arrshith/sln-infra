import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { projects } from "../src/lib/content";
import { validateEnquiry } from "../src/lib/enquiry";
import { POST } from "../src/app/api/enquiry/route";
import { setRepository } from "../src/lib/leads/repository";
import { rm } from "node:fs/promises";
import { join } from "node:path";

// The enquiry popup opens 6s into a visit; these tests are about other things.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // Also runs in sandboxed frames (the blocked map), where storage throws.
    try {
      sessionStorage.setItem("sln-enquiry-popup", "1");
    } catch {}
  });
});

const routes = [
  "/",
  "/projects",
  "/projects/completed",
  "/projects/ongoing",
  "/projects/upcoming",
  "/about",
  "/contact",
  "/careers",
  "/blog",
  "/privacy",
  "/disclaimer",
  ...projects.map((p) => `/projects/${p.slug}`),
];

test("all pages render, stay within the viewport, and have accessible landmarks and metadata", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("https://maps.google.com/**", (route) => route.abort());
  for (const width of [1440, 1280, 1024, 768, 390, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route, {
        waitUntil: "networkidle",
      });
      expect(response?.status(), `${route} at ${width}px`).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/SLN Infra/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://www.slninfra.in${route === "/" ? "" : route}`,
      );
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
        `${route} overflows at ${width}px`,
      ).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test("city filters show the matching community and navigation preserves project intent", async ({
  page,
}) => {
  await page.goto("/projects");
  await page.getByRole("button", { name: "Hyderabad" }).click();
  await expect(page.locator(".projects-grid article")).toHaveCount(1);
  await expect(page.locator(".projects-grid")).toContainText(
    "SLN Sundaram Palms",
  );
  await page
    .getByRole("link", { name: "Explore SLN Sundaram Palms", exact: true })
    .click();
  await page.getByRole("link", { name: "Arrange a private visit" }).click();
  await expect(page.locator("#project")).toHaveValue("sundaram-palms");
  await expect(page.locator("#message")).toHaveValue(/arrange a visit/);
});

test("mobile menu traps focus, supports Escape, restores focus, and closes on navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(
        () =>
          document.activeElement === document.body ||
          !!document.activeElement?.closest("dialog"),
      ),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(menu).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await menu.getByRole("link", { name: /Our projects/ }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(menu).not.toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("gallery supports keyboard browsing and returns focus", async ({
  page,
}) => {
  await page.goto("/projects/nidhi-aura");
  const image = page.getByRole("button", {
    name: "Enlarge The streetscape",
  });
  await image.click();
  const gallery = page.getByRole("dialog", {
    name: "SLN Nidhi Aura image gallery",
  });
  await expect(gallery).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(gallery).toContainText("2 / 5");
  await page.keyboard.press("Escape");
  await expect(gallery).not.toBeVisible();
  await expect(image).toBeFocused();
});

test("email enquiry validates, preserves input, and never claims an unsent email was delivered", async ({
  page,
}) => {
  await page.goto("/contact?project=nidhi-aura");
  await page.getByRole("button", { name: "Prepare your enquiry" }).click();
  await expect(page.locator("#name")).toBeFocused();
  await page.locator("#name").fill("Test Visitor");
  await page.locator("#phone").fill("abcdefgh");
  await page.locator("#email").fill("visitor@example.com");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Prepare your enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "valid phone number",
  );
  await page.locator("#phone").fill("+91 99999 99999");
  await page.getByRole("button", { name: "Prepare your enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("has not been sent yet");
  const href = await page
    .getByRole("link", { name: "Open email draft" })
    .getAttribute("href");
  expect(decodeURIComponent(href!)).toContain("SLN Nidhi Aura");
  expect(href).toMatch(/^mailto:sales@slninfra.net\?/);
  await expect(page.locator("#name")).toHaveValue("Test Visitor");
});

test("main page types have no automated WCAG A/AA violations", async ({
  page,
}) => {
  await page.route("https://maps.google.com/**", (route) => route.abort());
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 960 });
    for (const route of [
      "/",
      "/projects",
      "/projects/ongoing",
      "/projects/nidhi-aura",
      "/about",
      "/contact",
      "/careers",
      "/blog",
    ]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        results.violations,
        `${route} at ${width}: ${JSON.stringify(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
    }
  }
});

test("server rejects invalid enquiries and reports actual delivery outcomes", async () => {
  // This test calls the route handler in-process, where NODE_ENV is not
  // "production" and the lead store is therefore live. Left alone, every run
  // filed its fixtures into the developer's own inbox — seven "Test Visitor"
  // enquiries turned up in it before this was noticed.
  //
  // Clearing the cached repository is not enough on its own: the next call
  // simply builds another one against the default file. The store has to be
  // pointed somewhere disposable first.
  const leadFile = join(process.cwd(), ".admin-data", `route-test-${process.pid}.json`);
  process.env.LEAD_DATA_FILE = leadFile;
  setRepository(null);
  const input = {
    name: "Test Visitor",
    phone: "+91 99999 99999",
    email: "visitor@example.com",
    project: "nidhi-aura",
    message: "Test only",
    consent: true,
    website: "",
  };
  expect(validateEnquiry({ ...input, consent: false })).toHaveProperty("error");
  // Email is optional only in the popup, and must still be valid if given.
  expect(validateEnquiry({ ...input, email: "" })).toHaveProperty("error");
  expect(
    validateEnquiry({ ...input, email: "", source: "popup" }),
  ).toHaveProperty("data");
  expect(
    validateEnquiry({ ...input, email: "nope", source: "popup" }),
  ).toHaveProperty("error");
  expect(
    validateEnquiry({ ...input, project: "invented-project" }),
  ).toHaveProperty("error");
  expect(validateEnquiry({ ...input, website: "spam" })).toHaveProperty(
    "error",
  );
  expect(
    validateEnquiry({ ...input, message: "x".repeat(2001) }),
  ).toHaveProperty("error");
  const req = (body: unknown = input, origin = "http://localhost") =>
    new Request("http://localhost/api/enquiry", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  expect((await POST(req(input, "https://other.example"))).status).toBe(403);
  // The check compares Origin to the Host the browser asked for, not to the
  // address the server is bound to. `next dev --hostname 0.0.0.0` makes those
  // differ, and the site's own form was getting 403 from its own API.
  const hosted = (origin: string, host: string) =>
    new Request("http://0.0.0.0:3000/api/enquiry", {
      method: "POST",
      headers: { origin, host, "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  // Same host, bound elsewhere: allowed (503 = accepted, no receiver configured).
  expect((await POST(hosted("http://localhost:3000", "localhost:3000"))).status).not.toBe(403);
  // Different host: still refused.
  expect((await POST(hosted("https://evil.example", "localhost:3000"))).status).toBe(403);
  // With no Host header at all — a directly constructed Request, never a
  // browser — the URL stands in for it, so same-origin still resolves.
  expect((await POST(req(input, "http://localhost"))).status).not.toBe(403);
  expect((await POST(req(input, "https://elsewhere.example"))).status).toBe(403);
  expect((await POST(req({ ...input, email: "invalid" }))).status).toBe(400);
  expect(
    (await POST(req({ ...input, message: "x".repeat(17000) }))).status,
  ).toBe(413);
  const originalFetch = globalThis.fetch;
  const endpoint = process.env.ENQUIRY_WEBHOOK_URL;
  const secret = process.env.ENQUIRY_WEBHOOK_SECRET;
  try {
    delete process.env.ENQUIRY_WEBHOOK_URL;
    delete process.env.ENQUIRY_WEBHOOK_SECRET;
    expect((await POST(req())).status).toBe(503);
    process.env.ENQUIRY_WEBHOOK_URL = "https://example.invalid/test-only";
    process.env.ENQUIRY_WEBHOOK_SECRET = "test-only";
    globalThis.fetch = async () => new Response("", { status: 503 });
    expect((await POST(req())).status).toBe(502);
    globalThis.fetch = async (_url, options) => {
      expect(JSON.parse(String(options?.body))).toMatchObject(input);
      expect(options?.headers).toMatchObject({
        Authorization: "Bearer test-only",
      });
      return new Response("", { status: 200 });
    };
    expect((await POST(req())).status).toBe(200);
  } finally {
    await rm(leadFile, { force: true });
    delete process.env.LEAD_DATA_FILE;
    setRepository(null);
    globalThis.fetch = originalFetch;
    if (endpoint === undefined) delete process.env.ENQUIRY_WEBHOOK_URL;
    else process.env.ENQUIRY_WEBHOOK_URL = endpoint;
    if (secret === undefined) delete process.env.ENQUIRY_WEBHOOK_SECRET;
    else process.env.ENQUIRY_WEBHOOK_SECRET = secret;
  }
});

test("sitemap, legacy redirects, real images, and missing pages behave correctly", async ({
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  for (const p of projects) {
    expect(await sitemap.text()).toContain(`/projects/${p.slug}`);
    expect((await request.get(p.image)).status()).toBe(200);
  }
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect((await request.get("/about-us", { maxRedirects: 0 })).status()).toBe(
    308,
  );
  expect((await request.get("/projects/no-such-project")).status()).toBe(404);
});

test("stage listings show exactly the communities at each stage", async ({
  page,
}) => {
  for (const stage of ["completed", "ongoing", "upcoming"] as const) {
    await page.goto(`/projects/${stage}`);
    await expect(page.locator("main h1")).toHaveCount(1);

    const expected = projects.filter((p) => p.stage === stage);
    await expect(page.locator(".projects-grid article")).toHaveCount(
      expected.length,
    );

    if (expected.length === 0) {
      await expect(page.locator(".stage-empty")).toBeVisible();
      // The route still offers a way onward.
      await expect(
        page.getByRole("link", { name: /View all projects/ }),
      ).toBeVisible();
    }
  }

  // Each stage tab counts its communities.
  await page.goto("/projects");
  const ongoing = page.getByRole("link", { name: /Ongoing/ });
  await expect(ongoing).toContainText(
    String(projects.filter((p) => p.stage === "ongoing").length).padStart(2, "0"),
  );
  await expect(page.locator(".projects-grid article")).toHaveCount(
    projects.length,
  );
});

test("EMI calculator computes a correct reducing-balance instalment", async ({
  page,
}) => {
  await page.goto("/projects/nidhi-aura#emi");
  const figure = page.locator(".emi-figure");
  await expect(figure).toBeVisible();

  // Read the calculator's own inputs, then check the displayed instalment
  // against the standard formula computed independently here.
  const inputs = await page.evaluate(() => {
    const ranges = Array.from(
      document.querySelectorAll<HTMLInputElement>(".emi-field input"),
    ).map((input) => Number(input.value));
    const [price, downPct, rate, tenure] = ranges;
    return { price, downPct, rate, tenure };
  });

  const principal =
    inputs.price - Math.round((inputs.price * inputs.downPct) / 100);
  const r = inputs.rate / 12 / 100;
  const n = inputs.tenure * 12;
  const expected = Math.round(
    (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1),
  );

  const shown = Number((await figure.innerText()).replace(/[^0-9]/g, ""));
  expect(shown).toBe(expected);

  // Moving a control must move the figure.
  await page.locator(".emi-field input").last().fill("10");
  await expect(figure).not.toHaveText(new RegExp(`^\D*${expected}\D*$`));
});

test("a project page shows only the sections it has data for", async ({
  page,
}) => {
  // Nidhi Palms has its full catalogue on the site; Vogue has none of it yet.
  // Every catalogue section must appear on the first and be absent, not
  // empty, on the second, and the numbering must stay contiguous on both.
  const catalogue = [
    "#highlights",
    "#villa",
    "#plans",
    "#masterplan",
    "#specifications",
    "#connectivity",
    "#rera",
  ];
  for (const [slug, present] of [
    ["nidhi-palms", true],
    ["vogue", false],
  ] as const) {
    await page.goto(`/projects/${slug}`);
    for (const id of catalogue)
      await expect(page.locator(id), `${slug} ${id}`).toHaveCount(
        present ? 1 : 0,
      );

    const numbers = await page
      .locator(".project-subnav nav a")
      .evaluateAll((links) => links.length);
    const printed = await page
      .locator("section .label-num")
      .evaluateAll((els) => els.map((el) => el.textContent?.trim()));
    expect(printed.slice(0, numbers)).toEqual(
      Array.from({ length: numbers }, (_, i) => String(i + 1).padStart(2, "0")),
    );
  }
});

test("catalogue configurations switch plans, and every catalogue file serves", async ({
  page,
  request,
}) => {
  await page.goto("/projects/nidhi-aura#plans");
  await page
    .getByRole("button", { name: /^4 BHK Standard, West facing/ })
    .click();
  const meta = page.locator(".plans-meta");
  await expect(meta).toContainText("2,887 sq. ft.");
  await expect(meta).toContainText("26 to 36, 58 to 62 & 64 to 72");

  for (const slug of ["nidhi-palms", "nidhi-aura"]) {
    const project = projects.find((p) => p.slug === slug)!;
    const files = [
      ...(project.configurations ?? []).map((c) => c.floorPlan!.src),
      ...project.galleries.flatMap((g) => g.items.map((i) => i.src)),
      project.masterPlan!.src,
      project.rera!.certificate!.href,
    ];
    for (const file of files)
      expect((await request.get(file)).status(), file).toBe(200);
  }
});

/**
 * The header links used to answer a hover with motion alone: the label rolled
 * up and was replaced by an identical copy, so once it landed the header looked
 * exactly as it had before. Hold still on a link and nothing said you were on
 * it.
 *
 * That is worst for the people this suite runs as. Every test here uses
 * `reducedMotion: "reduce"`, and the reduced-motion block collapses every
 * transition to 0.001ms — so for those visitors the roll did not happen at all
 * and the hover was entirely silent. This test therefore runs in the suite's
 * default mode on purpose: it asserts a state that does not depend on movement.
 */
test("nav links answer a hover with a state, not only a movement", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.locator(".desktop-nav .nav-link", { hasText: "Our story" });

  const ruleWidth = async () =>
    link.evaluate((el) => {
      const t = getComputedStyle(el, "::after").transform;
      if (t === "none") return 0;
      // matrix(a, b, c, d, e, f) — `a` is the horizontal scale.
      return Number(t.slice(t.indexOf("(") + 1).split(",")[0]);
    });

  expect(await ruleWidth(), "rule should be undrawn at rest").toBe(0);
  await link.hover();
  await expect
    .poll(ruleWidth, { message: "rule should be drawn under a hovered link" })
    .toBe(1);
});

/**
 * A button's hover fill is an absolutely positioned `::before`. A positioned
 * box paints above non-positioned in-flow content, and a bare text node cannot
 * be lifted out of the way because only an element can carry a `z-index` — so a
 * label written straight into a button disappeared under the amber on hover.
 * It happened on the enquiry form's submit button and on the error page.
 *
 * Both halves are checked: the fill has to paint behind the content, which
 * makes the bug impossible whatever the markup, and every label still has to be
 * an element, which keeps the buttons consistent and catches the day someone
 * puts the fill back in front.
 */
test("button labels survive the hover fill", async ({ page }) => {
  for (const route of ["/", "/contact", "/projects/nidhi-aura"]) {
    await page.goto(route);

    const buttons = await page.evaluate(() => {
      const found = [...document.querySelectorAll(".button")];
      return {
        count: found.length,
        // The fill must sit behind the content, not in front of it.
        fillZIndex: found.map((b) => getComputedStyle(b, "::before").zIndex),
        // A label React wrote as a bare text node cannot be lifted above a
        // positioned box; every one of them must be wrapped in an element.
        withBareLabels: found
          .filter((b) =>
            [...b.childNodes].some(
              (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim(),
            ),
          )
          .map((b) => b.className + ": " + b.textContent?.trim()),
      };
    });

    // Guard against the check passing on a page that happens to have none.
    expect(buttons.count, `${route} has no .button to check`).toBeGreaterThan(0);
    expect(buttons.withBareLabels, route).toEqual([]);
    for (const z of buttons.fillZIndex) {
      expect(Number(z), `${route}: hover fill must paint behind the label`).toBeLessThan(0);
    }
  }
});

/**
 * ScrollTrigger's `pin` wraps the pinned element in a `div.pin-spacer` and
 * moves it inside — a structural edit to DOM React believes it owns. When the
 * pinned element is also a component's outermost node, it is one of the topmost
 * host nodes React removes on unmount, and `parent.removeChild(section)` then
 * throws `NotFoundError: The node to be removed is not a child of this node`.
 * Every client-side navigation away from the homepage died on it.
 *
 * Two checks, because one alone would not have caught it:
 *
 *  - the structural rule, which fails the moment a pin is attached to a
 *    component root again, whether or not anyone navigates in a test;
 *  - the behaviour, navigating the way a visitor does.
 *
 * Both need real motion and a desktop width: the pins are built inside
 * `gsap.matchMedia()` and exist under no other conditions. The rest of the
 * suite runs with reduced motion, where this bug is invisible — which is
 * exactly how it reached the homepage twice.
 */
test.describe("pinned sections and client-side navigation", () => {
  test.use({ reducedMotion: "no-preference", viewport: { width: 1440, height: 900 } });

  test("no pin-spacer is ever a direct child of main", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    // Let every matchMedia timeline build.
    await page.waitForTimeout(1500);

    const dom = await page.evaluate(() => {
      const main = document.querySelector("main")!;
      return {
        spacersTotal: document.querySelectorAll(".pin-spacer").length,
        spacersUnderMain: [...main.children].filter((c) =>
          c.classList.contains("pin-spacer"),
        ).length,
        mainChildren: [...main.children].map((c) => c.className.split(" ")[0]),
      };
    });

    // The pins must actually exist, or this test would pass by doing nothing.
    expect(dom.spacersTotal, JSON.stringify(dom)).toBeGreaterThan(0);
    expect(dom.spacersUnderMain, JSON.stringify(dom)).toBe(0);
  });

  test("navigating away from the pinned homepage does not throw", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => {
      // WebKit reports a cancelled Next.js RSC prefetch as a page error
      // ("…?_rsc=… due to access control checks"), and navigating briskly —
      // which is the whole point of this test — cancels them routinely. It is
      // browser noise about a request nobody is waiting for, already recorded
      // in docs/validation.md from an earlier session.
      //
      // The filter is deliberately narrow: both an `_rsc=` prefetch URL and
      // that exact phrase. A removeChild NotFoundError, which is what this test
      // exists to catch, matches neither and still fails the run.
      const cancelledPrefetch =
        error.message.includes("_rsc=") &&
        error.message.includes("access control checks");
      if (!cancelledPrefetch) errors.push(error.message);
    });

    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);

    for (const href of ["/about", "/projects", "/contact", "/careers"]) {
      // Back to the homepage each time, scrolled through both pinned sections,
      // so the teardown under test is the one a visitor actually triggers.
      await page.goto("/");
      await page.waitForTimeout(800);
      await page.mouse.wheel(0, 2400);
      await page.waitForTimeout(600);

      await page.evaluate((target) => {
        const link =
          [...document.querySelectorAll<HTMLAnchorElement>(`a[href="${target}"]`)].find(
            (a) => a.offsetParent !== null,
          ) ?? document.querySelector<HTMLAnchorElement>(`a[href="${target}"]`);
        link?.click();
      }, href);

      await page.waitForURL(`**${href}`);
      // Assert the errors first: a broken teardown shows up here as the
      // removeChild NotFoundError, which names the problem, before it shows up
      // as a page that failed to render, which does not.
      expect(errors, `navigating to ${href}`).toEqual([]);
      await expect(page.locator("main h1")).toBeVisible();
    }
  });
});

/**
 * A frame whose proportions are invented rather than taken from the picture is
 * how this site has twice lost the architecture it was showing: `cover` scales
 * the render to fill the box and silently discards whatever does not fit. The
 * elevation strip lost its rooflines that way; the clay plate lost 46% of the
 * villa. Ratios are checked against the file, not eyeballed.
 */
test("image plates are shaped by their pictures, not the other way round", async ({
  page,
}) => {
  await page.goto("/");
  const frame = page.locator(".clay-plate .parallax");
  await frame.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>(".clay-plate img");
    return !!img && img.complete && img.naturalWidth > 0;
  });

  const plate = await page.evaluate(() => {
    const box = document.querySelector<HTMLElement>(".clay-plate .parallax")!;
    const img = document.querySelector<HTMLImageElement>(".clay-plate img")!;
    const r = box.getBoundingClientRect();
    return {
      frameRatio: r.width / r.height,
      sourceRatio: img.naturalWidth / img.naturalHeight,
      // The arch has to be on the box that clips, not on the figure inside it:
      // the figure is scaled up for the parallax pan and its own corners are
      // pushed outside the aperture, taking the curve with them.
      radiusOnAperture: getComputedStyle(box).borderRadius,
    };
  });

  expect(Math.abs(plate.frameRatio - plate.sourceRatio)).toBeLessThan(0.02);
  expect(plate.radiusOnAperture).not.toBe("0px");
});

/**
 * The form cannot submit without JavaScript, so it is hidden and a direct line
 * to the team takes its place. Both halves are expressed in the cascade rather
 * than in a `<noscript>` element: with scripting enabled the parser reduces
 * that element's contents to raw text while React still expects the elements
 * it rendered, so unmounting a page holding one killed the next client-side
 * navigation with a `removeChild` NotFoundError.
 */
test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("hides the enquiry form and leaves a way to reach the team", async ({
    page,
  }) => {
    for (const route of ["/contact", "/channel-partners"]) {
      await page.goto(route);
      await expect(page.locator(".enquiry-form")).toBeHidden();
      const fallback = page.locator(".no-script");
      await expect(fallback).toBeVisible();
      await expect(fallback).toContainText("+91 80950 44474");
    }
  });
});

test("no page ships a noscript element, which React and the parser disagree about", async ({
  page,
}) => {
  for (const route of ["/", "/contact", "/channel-partners", "/projects/nidhi-aura"]) {
    await page.goto(route);
    expect(await page.locator("noscript").count(), route).toBe(0);
  }
});

/**
 * The homepage and every project page now carry the enquiry form itself rather
 * than a link to it. Two things have to hold for that to be worth doing: the
 * project page must arrive at the form already knowing what it is about, and
 * the form must still reach the email-draft path on a page that is prerendered
 * and therefore cannot read the webhook configuration for itself.
 */
test.describe("inline enquiry sections", () => {
  test("carry the form, with the project already chosen", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#enquire .enquiry-form")).toBeVisible();
    await expect(page.locator("#enquire select[name=project]")).toHaveValue("");

    await page.goto("/projects/nidhi-aura");
    // The hero's call to action moves down this page instead of leaving it.
    await expect(page.locator(".project-hero .button")).toHaveAttribute(
      "href",
      "#enquire",
    );
    await expect(page.locator("#enquire select[name=project]")).toHaveValue(
      "nidhi-aura",
    );
    await expect(page.locator("#enquire textarea")).toHaveValue(
      /arrange a visit/,
    );

    // A sold-out community asks a different question, and must not preselect
    // itself as something to enquire about buying.
    await page.goto("/projects/palazzo");
    await expect(page.locator("#enquire select[name=project]")).toHaveValue("");
    await expect(page.locator("#enquire-title")).toContainText("comes next");
  });

  test("fall back to the email draft when the route reports no receiver", async ({
    page,
  }) => {
    await page.route("**/api/enquiry", (route) =>
      route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: "Please contact us by email or phone." }),
      }),
    );
    await page.goto("/projects/nidhi-aura");
    await page.locator("#enquire #name").fill("Test Visitor");
    await page.locator("#enquire #phone").fill("+91 99999 99999");
    await page.locator("#enquire #email").fill("visitor@example.com");
    await page.locator("#enquire").getByRole("checkbox").check();
    await page.locator("#enquire").getByRole("button", { name: "Send your enquiry" }).click();

    const status = page.locator("#enquire").getByRole("status");
    await expect(status).toContainText("has not been sent yet");
    // The panel is where the outcome is, so it is where focus goes.
    await expect(status).toBeFocused();
    const href = await page
      .getByRole("link", { name: "Open email draft" })
      .getAttribute("href");
    expect(decodeURIComponent(href!)).toContain("SLN Nidhi Aura");
    expect(href).toMatch(/^mailto:sales@slninfra\.net\?/);
  });
});

/**
 * The footer's closing sequence hides its own content in JavaScript and brings
 * it back on a ScrollTrigger. That is only safe while the trigger is guaranteed
 * to fire — if it ever does not, the site's address, phone number and legal
 * links are invisible with nothing to reveal them.
 *
 * The rest of the suite runs with reduced motion, where the sequence never
 * arms, so this is the one place that exercises it for real. Short pages are
 * included deliberately: they have the least scroll available to reach the
 * trigger.
 */
test.describe("footer closing sequence", () => {
  test.use({ reducedMotion: "no-preference" });

  test("always finishes revealing the footer, at every viewport", async ({
    page,
  }) => {
    // Height is the dimension that matters here — it decides how much scroll a
    // page has left to reach the trigger — so it varies most; width only needs
    // the two layouts.
    for (const height of [900, 700, 620]) {
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height });
        for (const route of ["/", "/disclaimer", "/privacy", "/careers"]) {
          await page.goto(route);
          const where = `${route} at ${width}x${height}`;

          // The scroll happens inside the poll rather than once before it. The
          // homepage's pinned sections only add their spacing after they have
          // measured, so a single scroll-to-bottom taken too early lands short
          // and the footer drifts back below the fold as the document grows.
          await expect
            .poll(
              () =>
                page.evaluate(() => {
                  window.scrollTo(0, document.documentElement.scrollHeight);
                  const opacity = (selector: string) => {
                    const el = document.querySelector(selector);
                    return el ? getComputedStyle(el).opacity : "missing";
                  };
                  return {
                    column: opacity(".footer-col"),
                    legal: opacity(".footer-bottom > *"),
                    // Fully uncovered, not left mid-wipe. Matched from the
                    // start of the string, because "inset(100% 0px 0px)"
                    // contains the substring "0%" as well.
                    wordmark: /^(none|inset\(0(%|px))/.test(
                      getComputedStyle(
                        document.querySelector(".footer-wordmark")!,
                      ).clipPath,
                    ),
                  };
                }),
              { message: where, timeout: 10000 },
            )
            .toEqual({ column: "1", legal: "1", wordmark: true });

          await expect(
            page.locator(".footer-col a").first(),
            where,
          ).toBeVisible();
        }
      }
    }
  });

  test("focusing a footer link makes it visible immediately", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/disclaimer");

    const column = page.locator(".footer-col").first();
    // Wait for hydration to actually arm the sequence, otherwise a slow load
    // leaves the footer untouched and the test passes without proving
    // anything.
    await expect
      .poll(() => column.evaluate((el) => getComputedStyle(el).opacity))
      .toBe("0");

    const link = page.locator(".footer-col a").first();
    // Focus arrives while the columns are still transparent.
    await link.focus();

    // No waiting for the timeline — focus is expected to land it at once.
    expect(await link.evaluate((el) => getComputedStyle(el).opacity)).not.toBe(
      "0",
    );
    expect(await column.evaluate((el) => getComputedStyle(el).opacity)).toBe(
      "1",
    );
  });

  test("respects reduced motion by never hiding the footer at all", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    expect(
      await page
        .locator(".footer-col")
        .first()
        .evaluate((el) => getComputedStyle(el).opacity),
    ).toBe("1");
  });
});

/**
 * The homepage hero pins itself on desktop, which wraps it in GSAP's
 * pin-spacer. If the pin is still in place when React removes the hero on
 * navigation, React's removeChild throws and the next page never renders.
 * The rest of the suite runs with reduced motion, where nothing pins, so this
 * test turns motion on deliberately.
 */
test.describe("client navigation with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("leaving the pinned homepage hero renders the next page", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem("sln-enquiry-popup", "1");
      } catch {}
    });
    await page.setViewportSize({ width: 1440, height: 900 });

    for (const target of ["/projects", "/about"]) {
      await page.goto("/", { waitUntil: "load" });
      await page.waitForTimeout(800);
      await page.locator(`.desktop-nav a[href="${target}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${target}$`));
      await expect(page.locator("main h1")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
