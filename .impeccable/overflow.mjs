import { chromium } from "@playwright/test";
const b = await chromium.launch();
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const p = await (await b.newContext({ viewport: vp, reducedMotion: "reduce" })).newPage();
  await p.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const rc = el.getBoundingClientRect();
      if (rc.right > W + 2 && rc.width > 0) out.push(`${el.tagName}.${String(el.className).slice(0, 60)} right=${Math.round(rc.right)} w=${Math.round(rc.width)}`);
    }
    return { W, sw: document.documentElement.scrollWidth, bodyOverflowX: getComputedStyle(document.body).overflowX, out: out.slice(0, 12) };
  });
  console.log(JSON.stringify(r, null, 1));
}
await b.close();
