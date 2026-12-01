import { expect, test } from "@playwright/test";

test.describe("keyboard", () => {
  test.skip(({ isMobile }) => isMobile, "Keyboard checks run on desktop.");

  test("the first Tab reveals a skip link that jumps to the content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("the order form works with the keyboard alone", async ({ page }) => {
    await page.goto("/order/website");
    await page.getByRole("radio", { name: /Business website/ }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: /Restaurant or café/ })).toBeChecked();
    await page.getByRole("button", { name: "Continue to extras" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/order\/extras/);
    // Focus moves to the new step's heading.
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  });

  test("focus is always visible", async ({ page }) => {
    await page.goto("/order/details");
    await page.getByLabel("Business name").focus();
    const ring = await page.getByLabel("Business name").evaluate((el) => getComputedStyle(el).boxShadow);
    expect(ring).not.toBe("none");
  });
});
