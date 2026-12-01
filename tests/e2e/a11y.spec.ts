import { test } from "@playwright/test";
import { expectNoA11yViolations } from "./helpers";

const pages = [
  "/",
  "/ar",
  "/order/website",
  "/order/extras?type=restaurant&add=logo",
  "/order/details",
  "/ar/order/extras?type=business",
  "/privacy",
  "/ar/terms",
  "/admin/sign-in",
];

for (const path of pages) {
  test(`no WCAG 2.2 AA violations: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expectNoA11yViolations(page, path);
  });
}

test("no violations in dark mode either", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  for (const path of ["/", "/order/extras?type=booking"]) {
    await page.goto(path);
    await expectNoA11yViolations(page, `${path} (dark)`);
  }
  await context.close();
});
