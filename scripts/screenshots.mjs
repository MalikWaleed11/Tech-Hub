// Takes full-page screenshots for design review.
// Usage: node scripts/screenshots.mjs <outDir> <path> [path...]
// Env: BASE_URL (default http://localhost:3000), WIDTHS (default 390,1366), THEMES (default light,dark), SCALE (default 1)
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const [outDir, ...paths] = process.argv.slice(2);
if (!outDir || paths.length === 0) {
  console.error("Usage: node scripts/screenshots.mjs <outDir> <path> [path...]");
  process.exit(1);
}
const base = process.env.BASE_URL ?? "http://localhost:3000";
const widths = (process.env.WIDTHS ?? "390,1366").split(",").map(Number);
const themes = (process.env.THEMES ?? "light,dark").split(",");
const scale = Number(process.env.SCALE ?? 1);
const fullPage = process.env.FULL !== "0";

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
for (const theme of themes) {
  for (const width of widths) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 900 },
      deviceScaleFactor: scale,
      colorScheme: theme,
      reducedMotion: "reduce",
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    const page = await ctx.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "load" });
      await page.waitForTimeout(800);
      await page.evaluate(() => document.fonts.ready);
      const name = `${p.replace(/^\//, "").replace(/[/?=&]/g, "_") || "home"}-${width}-${theme}.png`;
      await page.screenshot({ path: `${outDir}/${name}`, fullPage });
      console.log(`${outDir}/${name}`);
    }
    await ctx.close();
  }
}
await browser.close();
