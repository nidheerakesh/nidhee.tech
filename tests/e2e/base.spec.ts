import { expect, test } from "@playwright/test";

test("sweet is the default and tokens match the spec", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(251, 243, 245)");
  await expect(page.locator("body")).toHaveCSS("font-size", "16px");
});
