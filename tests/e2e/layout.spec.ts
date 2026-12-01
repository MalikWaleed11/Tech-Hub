import { expect, test } from "@playwright/test";

// The widths from the brief that the two main test screens (390 and 1366) don't cover.
const WIDTHS = [360, 768, 1024, 1920];
const PAGES = ["/", "/ar", "/order/website", "/ar/order/extras?type=business", "/privacy"];

test.describe("no sideways scrolling", () => {
  test.skip(({ isMobile }) => isMobile, "Runs once; each width sets up its own screen.");

  for (const width of WIDTHS) {
    test(`at ${width}px`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 900 },
        isMobile: width < 600,
        hasTouch: width < 600,
      });
      const page = await context.newPage();
      for (const path of PAGES) {
        await page.goto(path);
        await page.waitForSelector("html[data-hydrated]", { state: "attached" });
        // Render every deferred section at its real size before measuring.
        await page.addStyleTag({ content: ".defer-render{content-visibility:visible!important}" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} scrolls sideways at ${width}px`).toBe(0);
      }
      await context.close();
    });
  }
});
