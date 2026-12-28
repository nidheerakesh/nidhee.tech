import { expect, test } from "@playwright/test";

test("dark is the default and tokens match the spec", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-side", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(18, 12, 12)");
  await expect(page.locator("body")).toHaveCSS("font-size", "16px");
});
