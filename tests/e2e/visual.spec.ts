import { expect, test } from "@playwright/test";

/*
  Visual regression: compares key screens with approved snapshots in tests/e2e/visual.spec.ts-snapshots.
  After an intended design change, run `pnpm e2e:update` and commit the new snapshots.
*/
const screens = [
  { name: "home-hero", path: "/", full: false },
  { name: "home-prices", path: "/#prices", full: false },
  { name: "order-extras", path: "/order/extras?type=business&add=copy", full: false },
  { name: "ar-home-hero", path: "/ar", full: false },
];

for (const s of screens) {
  test(`looks right: ${s.name}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(s.path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await expect(page).toHaveScreenshot(`${s.name}.png`, { fullPage: s.full });
  });
}
