import { test, expect } from "@playwright/test";

const popup = (page: import("@playwright/test").Page) =>
  page.getByRole("dialog", { name: "Enquire with SLN Infra" });

test("enquiry popup opens after 6s, once per visit, and submits without an email", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/vogue");
  // The popup's clock starts at navigation, not when goto() resolves, so
  // measure on the page's own clock or a slow load opens it "early".
  await page.waitForFunction(() => performance.now() > 4500);
  await expect(popup(page)).not.toBeVisible();
  await expect(popup(page)).toBeVisible({ timeout: 4000 });
  await expect(popup(page).locator("#project")).toHaveValue("vogue");

  // Email and community are optional in the popup.
  await popup(page).locator("#name").fill("Test Visitor");
  await popup(page).locator("#phone").fill("+91 99999 99999");
  await popup(page).getByRole("checkbox").check();
  await popup(page)
    .getByRole("button", { name: "Prepare your enquiry" })
    .click();
  await expect(popup(page).getByRole("status")).toContainText(
    "has not been sent yet",
  );

  await page.keyboard.press("Escape");
  await expect(popup(page)).not.toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");

  await page.reload();
  await page.waitForTimeout(9500);
  await expect(popup(page)).not.toBeVisible();
});

test("enquiry popup stays off pages that already are the enquiry", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.waitForTimeout(9500);
  await expect(popup(page)).not.toBeVisible();
});
