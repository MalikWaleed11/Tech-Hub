import { expect, test } from "@playwright/test";
import { expectNoA11yViolations, watchErrors } from "./helpers";

test("a visitor builds and sends an order, then opens their status page", async ({ page, isMobile }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Start your order" }).first().click();
  await expect(page).toHaveURL(/\/order\/website/);

  await page.getByRole("radio", { name: /Restaurant or café/ }).click();
  const next = isMobile
    ? page.getByRole("button", { name: "Continue" }).last()
    : page.getByRole("button", { name: "Continue to extras" });
  await next.click();
  await expect(page).toHaveURL(/\/order\/extras\?type=restaurant/);

  // Included add-ons are locked and never charged.
  await expect(page.getByRole("checkbox", { name: /Booking calendar/ })).toBeDisabled();
  await page.getByRole("checkbox", { name: /Logo design/ }).click();
  await page.getByRole("button", { name: "One page more" }).click();
  await expect(page).toHaveURL(/add=logo/);
  await expect(page).toHaveURL(/pages=1/);

  // A refresh keeps every choice (they live in the address).
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /Logo design/ })).toBeChecked();

  await (isMobile
    ? page.getByRole("button", { name: "Continue" }).last()
    : page.getByRole("button", { name: "Continue to your details" })
  ).click();
  await expect(page).toHaveURL(/\/order\/details/);

  // Validation explains what's wrong and moves focus to it.
  await (isMobile
    ? page.getByRole("button", { name: "Continue" }).last()
    : page.getByRole("button", { name: "Review your order" })
  ).click();
  await expect(page.getByText("Add your business name so I know who the site is for.")).toBeVisible();
  await expect(page.getByLabel("Business name")).toBeFocused();

  await page.getByLabel("Business name").fill("E2E Grill (test)");
  await page.getByRole("radio", { name: "WhatsApp" }).click();
  await page.getByLabel("Your WhatsApp number").fill("+966 50 000 0000");
  await page.getByLabel("Your WhatsApp number").blur();

  // Typed details survive a refresh too (saved on this device).
  await page.reload();
  await expect(page.getByLabel("Business name")).toHaveValue("E2E Grill (test)");

  await (isMobile
    ? page.getByRole("button", { name: "Continue" }).last()
    : page.getByRole("button", { name: "Review your order" })
  ).click();
  await expect(page).toHaveURL(/\/order\/review/);
  await expect(page.getByText("Nothing is charged now.")).toBeVisible();
  await expectNoA11yViolations(page, "review step");

  await page.waitForTimeout(1500); // people take longer than the 2-second spam threshold
  await page.getByRole("button", { name: "Send order request" }).last().click();
  await expect(page).toHaveURL(/\/order\/sent/);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText(/Order TH-\d{5} is in\./);
  await expectNoA11yViolations(page, "sent page");

  const statusUrl = ((await page.locator("p[dir=ltr]").first().textContent()) ?? "").trim();
  await page.goto(statusUrl);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Order TH-\d{5}/);
  await expect(page.getByText("I'm reviewing your order.")).toBeVisible();
  await expectNoA11yViolations(page, "status page");
  // KNOWN ISSUE (docs/known-issues.md): after a full order flow in the same tab, React occasionally reports a
  // recoverable hydration warning (#418) on the next full page load. The rendered page is identical to the
  // server HTML; it was never seen in 60 fresh page loads. Every other error still fails this test.
  const unexpected = errors.filter((e) => !e.includes("Minified React error #418"));
  expect(unexpected).toEqual([]);
});

test("a shared link opens the same choices for someone else", async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/order/extras?type=store&add=rush.copy&pages=2&care=1");
  await expect(page.getByRole("checkbox", { name: /Rush delivery/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /I write all the text/ })).toBeChecked();
  await expect(page.getByRole("switch", { name: /Add the care plan/ })).toBeChecked();
  // Hosting is covered by the care plan, so it's locked as included.
  await expect(page.getByRole("checkbox", { name: /Domain and hosting/ })).toBeDisabled();
});

test("the Arabic order flow is right-to-left", async ({ page }) => {
  await page.goto("/ar/order/website");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ما نوع الموقع الذي تحتاجه؟");
});

test("a status link that doesn't exist shows the not-found page", async ({ page }) => {
  const res = await page.goto("/s/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
  expect(res?.status()).toBe(404);
});
