import { expect, test, type Page } from "@playwright/test";

const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(150);
};
const projects = (page: Page) => page.locator("#projects h2");

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("scrolling tears the cover off and back on", async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      const scene = page.locator(".scene");
      const start = await scene.evaluate((el) => (el as HTMLElement).offsetTop + el.querySelector<HTMLElement>(".cover")!.offsetHeight - innerHeight);
      await scrollTo(page, Math.max(0, start) + viewport.height * 0.45);
      await expect(scene).toHaveAttribute("data-ripping");
      expect(await page.locator(".cover").evaluate((el) => el.style.clipPath)).toContain("polygon");
      await expect(page.locator(".edge.fibre")).toBeVisible();
      await scrollTo(page, Math.max(0, start) + viewport.height);
      await expect(scene).toHaveAttribute("data-ripped");
      await expect(page.locator(".cover")).toBeHidden();
      await expect(projects(page)).toBeInViewport();
      await scrollTo(page, 0);
      await expect(scene).not.toHaveAttribute("data-ripping");
      await expect(page.locator(".cover h1")).toBeInViewport();
      expect(await page.locator(".cover").evaluate((el) => el.style.clipPath)).toBe("");
    });

    test("all of the cover can be seen before it starts to tear", async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      const end = await page.locator(".cover").evaluate((el) => Math.max(0, el.getBoundingClientRect().bottom + scrollY - innerHeight));
      await scrollTo(page, Math.floor(end));
      await expect(page.locator(".scene")).not.toHaveAttribute("data-ripping");
      await expect(page.locator(".cake-label").last()).toBeInViewport();
    });

    test("reduced motion leaves the cover whole and in the page", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/", { waitUntil: "networkidle" });
      await scrollTo(page, viewport.height * 0.6);
      await expect(page.locator(".scene")).not.toHaveAttribute("data-ripping");
      const [cover, next] = await page.evaluate(() => [document.querySelector(".cover")!, document.querySelector("#projects")!].map((e) => e.getBoundingClientRect()));
      expect(next!.top).toBeGreaterThanOrEqual(cover!.bottom - 1);
    });
  });
}

test("tabbing back to the cover brings it into view", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator(".site-header nav a").last().focus();
  await scrollTo(page, 500);
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  await expect(page.locator(".cover .button-main")).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("tabbing past the cover tears it off first", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator(".cake-label").last().focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Squeeze the bear" })).toBeFocused();
  await expect(page.locator(".scene")).toHaveAttribute("data-ripped");
  await expect(page.getByRole("button", { name: "Squeeze the bear" })).toBeInViewport();
});

test("the side tabs show the page being read and jump to others", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".tabs")).toBeHidden();
  await page.locator(".cover").getByRole("link", { name: "See my projects" }).click();
  await expect(page.locator('.tabs a[href="#projects"]')).toHaveAttribute("aria-current", "true");
  await page.locator('.tabs a[href="#about"]').click();
  await expect(page.locator("#about h2")).toBeInViewport();
  await expect(page.locator(".tabs a[aria-current]")).toHaveAttribute("href", "#about");
});
