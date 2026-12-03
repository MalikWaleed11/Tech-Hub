import { expect, test } from "@playwright/test";
import { expectNoA11yViolations, signIn, watchErrors } from "./helpers";

test.describe("admin", () => {
  test.skip(({ isMobile }) => isMobile, "Covered on desktop; the layout is checked by the visual tests.");

  test("is private: visitors are sent to sign in, and exports are hidden", async ({ page }) => {
    await page.goto("/admin/orders");
    await expect(page).toHaveURL(/\/admin\/sign-in/);
    const res = await page.request.get("/admin/export?format=json");
    expect(res.status()).toBe(404);
  });

  test("the owner approves a new order and records the deposit", async ({ page, request }) => {
    const errors = watchErrors(page);
    // Place an order through the public API, as the order form does.
    const res = await request.post("/api/orders", {
      headers: { "content-type": "application/json", "x-real-ip": "10.20.30.40" },
      data: {
        selection: { type: "landing", addons: ["logo"], extraPages: 0, carePlan: false },
        client: {
          name: "Admin Test",
          business: "Admin E2E (test)",
          channel: "discord",
          contact: "admin_e2e",
          email: "",
        },
        notes: "",
        currency: "USD",
        locale: "en",
        bot: { website: "", elapsedMs: 10_000 },
      },
    });
    expect(res.status()).toBe(201);
    const { ref } = await res.json();

    await signIn(page);
    await expectNoA11yViolations(page, "dashboard");
    await page.goto(`/admin/orders?filter=new&q=${ref}`);
    await page.getByRole("link", { name: ref }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(ref);
    await expectNoA11yViolations(page, "order page");

    // Only legal next steps are offered.
    await expect(page.getByRole("button", { name: "Mark paid in full" })).toHaveCount(0);

    await page.getByRole("button", { name: /Approve and create deposit link/ }).click();
    await expect(page.getByText("Approving…", { exact: true })).toBeVisible();
    await expect(page.getByText("Approved").first()).toBeVisible({ timeout: 12_000 });

    await page.getByRole("button", { name: "Mark deposit paid" }).click();
    await page.getByLabel(/PayPal transaction ID/).fill("E2E-TXN-1");
    await page.getByRole("button", { name: "Yes, it's paid" }).click();
    await expect(page.getByText("Deposit paid").first()).toBeVisible({ timeout: 12_000 });

    // Undo really undoes: nothing changes if Undo is pressed.
    await page.getByRole("button", { name: "Start work" }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    await page.waitForTimeout(6000);
    await page.reload();
    await expect(page.getByRole("button", { name: "Start work" })).toBeVisible();
    // The one known, recoverable hydration warning (#418, see docs/known-issues.md) is tolerated;
    // any other error fails the test.
    expect(errors.filter((e) => !e.includes("Minified React error #418"))).toEqual([]);
  });
});
