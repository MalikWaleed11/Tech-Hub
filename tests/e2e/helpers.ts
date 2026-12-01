import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const TEST_PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? "local-dev-password";

/** Runs axe against WCAG 2.2 A and AA rules and fails on any violation, listing what and where. */
export async function expectNoA11yViolations(page: Page, label = page.url()) {
  // Scan only after React has finished hydrating, so the scanner never races the page.
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 4)
        .join("\n    ")}`,
  );
  expect(summary, `Accessibility violations on ${label}`).toEqual([]);
}

/** Collects console errors and uncaught exceptions so tests can assert the page is clean. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
  page.on("console", (m) => {
    // 404s here are prefetches of pages a test never opens; they are not errors in the page itself.
    if (m.type() === "error" && !/Failed to load resource/.test(m.text()))
      errors.push(`${page.url()} :: ${m.text()}`);
  });
  return errors;
}

export async function signIn(page: Page) {
  await page.goto("/admin/sign-in");
  // Type only once React has taken over the page, as a person would after it finished loading.
  await page.locator("html[data-hydrated]").waitFor();
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Sign in with test account" }).click();
  await page.waitForURL("**/admin");
}
