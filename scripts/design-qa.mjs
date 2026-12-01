// Design QA screenshots: every key screen at 390px and 1366px, light and dark, English and Arabic.
// Usage: node scripts/design-qa.mjs <outDir>      (the app must be running on BASE_URL, default :3000)
// Saves JPEGs (small enough to keep in git) named <screen>-<width>-<theme>.jpg
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const outDir = process.argv[2];
if (!outDir) {
  console.error("Usage: node scripts/design-qa.mjs <outDir>");
  process.exit(1);
}
const base = process.env.BASE_URL ?? "http://localhost:3000";
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();

// Create one order through the API so the status page has something to show.
const api = await browser.newContext();
const res = await api.request.post(`${base}/api/orders`, {
  headers: { "content-type": "application/json", "x-real-ip": "10.77.0.1" },
  data: {
    selection: { type: "restaurant", addons: ["logo", "copy"], extraPages: 1, carePlan: true },
    client: {
      name: "Layla",
      business: "Olive & Ember (sample)",
      channel: "whatsapp",
      contact: "+966500000077",
      email: "",
    },
    notes: "",
    currency: "SAR",
    locale: "en",
    bot: { website: "", elapsedMs: 10000 },
  },
});
const { statusUrl } = await res.json();
await api.close();
const statusPath = new URL(statusUrl).pathname;

const screens = [
  { name: "home", path: "/", full: true },
  { name: "home-ar", path: "/ar", full: true },
  { name: "order-website", path: "/order/website", full: false },
  { name: "order-extras", path: "/order/extras?type=restaurant&add=logo&pages=1", full: true },
  { name: "order-details", path: "/order/details?type=restaurant&add=logo", full: false },
  { name: "order-extras-ar", path: "/ar/order/extras?type=business&add=copy", full: false },
  { name: "status", path: statusPath, full: true },
  { name: "privacy", path: "/privacy", full: false },
];

for (const theme of ["light", "dark"]) {
  for (const width of [390, 1366]) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 900 },
      colorScheme: theme,
      reducedMotion: "reduce",
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    const page = await ctx.newPage();
    for (const s of screens) {
      await page.goto(base + s.path, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      // Render deferred sections before a full-page capture.
      if (s.full) {
        await page.addStyleTag({ content: ".defer-render{content-visibility:visible!important}" });
      }
      await page.waitForTimeout(700);
      const file = `${outDir}/${s.name}-${width}-${theme}.jpg`;
      await page.screenshot({ path: file, fullPage: s.full, type: "jpeg", quality: 72 });
      console.log(file);
    }
    await ctx.close();
  }
}
await browser.close();
