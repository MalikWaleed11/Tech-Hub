// Screenshots every section, the header and the footer of a page separately, for close design review.
// Usage: node scripts/section-shots.mjs <outDir> <path> [width=390] [theme=light]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const [outDir, path, width = "390", theme = "light"] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3000";
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const w = Number(width);
const ctx = await browser.newContext({
  viewport: { width: w, height: 900 },
  colorScheme: theme,
  reducedMotion: "reduce",
  isMobile: w < 600,
  hasTouch: w < 600,
});
const page = await ctx.newPage();
await page.goto(base + path, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
const els = await page.$$("body > header, main section, body > footer, main > form, main > div");
let i = 0;
for (const el of els) {
  const box = await el.boundingBox();
  if (!box || box.height < 20) continue;
  const id =
    (await el.getAttribute("id")) ??
    (await el.getAttribute("aria-labelledby")) ??
    (await el.evaluate((n) => n.tagName.toLowerCase()));
  const file = `${outDir}/${String(i++).padStart(2, "0")}-${id}-${w}-${theme}.png`;
  await el.screenshot({ path: file });
  console.log(file);
}
await browser.close();
