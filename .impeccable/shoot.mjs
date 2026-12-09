import { chromium } from "@playwright/test";
const out = "/home/arrshith.reddy/sln-infra/.impeccable/review";
const browser = await chromium.launch();
const shots = [
  ["about-desktop", "/about", { width: 1440, height: 900 }],
  ["home-desktop", "/", { width: 1440, height: 900 }],
  ["about-mobile", "/about", { width: 390, height: 844 }],
  ["home-mobile", "/", { width: 390, height: 844 }],
];
for (const [name, path, viewport] of shots) {
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.addInitScript(() => { try { localStorage.setItem("sln-enquiry-popup-dismissed", "1"); sessionStorage.setItem("sln-enquiry-popup", "1"); } catch {} });
  await page.goto("http://localhost:3000" + path, { waitUntil: "networkidle", timeout: 120000 });
  await page.addStyleTag({ content: "html{overflow-x:clip}" });
  // scroll through to trigger lazy images, then back
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await ctx.close();
  console.log(name);
}
await browser.close();
