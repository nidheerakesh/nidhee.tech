import { expect, test, type Page } from "@playwright/test";

const colour = (page: Page) => page.locator("[data-side-switch]").evaluate((el) => getComputedStyle(el).backgroundColor);
const press = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).first().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(300);
  return page.locator(selector).first().evaluate((el) => getComputedStyle(el).transform);
};

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("a tapped switch does not stay filled in", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-side-switch]").tap();
    await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
    await page.waitForTimeout(1600);
    expect(await colour(page)).toBe("rgba(0, 0, 0, 0)");
  });

  // Mobile Safari keeps :hover on after a tap, so touch screens must never get hover styles.
  test("hover styles do not apply on a touch screen", async ({ page }) => {
    await page.goto("/");
    const box = (await page.locator("[data-side-switch]").boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.waitForTimeout(300);
    expect(await colour(page)).toBe("rgba(0, 0, 0, 0)");
  });
});

test("a mouse still gets the hover colour", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-side-switch]").hover();
  await expect.poll(() => colour(page)).toBe("rgb(255, 156, 203)");
});

for (const selector of ["[data-side-switch]", ".button-main"]) {
  test(`${selector} gives slightly when pressed`, async ({ page }) => {
    await page.goto("/");
    expect(await press(page, selector)).toBe("matrix(0.97, 0, 0, 0.97, 0, 0)");
  });
}

test("reduced motion keeps pressed buttons still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await press(page, ".button-main")).toBe("none");
});
