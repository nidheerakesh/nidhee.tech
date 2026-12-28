import { expect, test, type Page } from "@playwright/test";

const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.waitForTimeout(150);
};
const openWithFilm = async (page: Page) => {
  const film = page.waitForResponse((r) => r.url().includes("/cake/slice-"));
  await page.goto("/");
  await (await film).finished();
  await page.waitForTimeout(400);
};
const cakeWidth = (page: Page) => page.locator(".cake-shot").evaluate((el) => el.getBoundingClientRect().width);
const drifted = (page: Page) => page.locator("[data-drift]").evaluateAll((els) => els.filter((el) => (el as SVGElement).style.transform).length);

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("scrolling cuts the cake and goes in through the gap, and back out", async ({ page }) => {
      await openWithFilm(page);
      const frame = page.locator(".scene-frame");
      const at = () => page.locator(".scene-film").evaluate((el) => Number((el as HTMLElement).dataset.frame));
      await scrollTo(page, viewport.height * 0.5);
      await expect(frame).toHaveAttribute("data-filming");
      await expect.poll(at).toBeGreaterThan(8);
      const first = await at();
      await scrollTo(page, viewport.height * 1.56);
      await expect.poll(at).toBeGreaterThan(first + 15);
      // By now the sponge fills the whole screen, corners included.
      await expect.poll(() => page.locator(".scene-film").evaluate((el) => {
        const { width, height } = el as HTMLCanvasElement;
        const brush = (el as HTMLCanvasElement).getContext("2d")!;
        return [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]].every(([x, y]) => brush.getImageData(x!, y!, 1, 1).data[3]! > 250);
      })).toBe(true);
      await scrollTo(page, 0);
      await expect(frame).not.toHaveAttribute("data-filming");
      await expect(page.locator(".cake-shot img:visible").first()).toBeVisible();
    });

    test("without the film, scrolling still flies into the cake and back out", async ({ page }) => {
      await page.route("**/*.reel", (route) => route.abort());
      await page.goto("/");
      const start = await cakeWidth(page);
      await scrollTo(page, viewport.height);
      expect(await cakeWidth(page)).toBeGreaterThan(start * 4);
      await scrollTo(page, 0);
      expect(await cakeWidth(page)).toBeCloseTo(start, 0);
    });

    test("the plain dive never leaves an empty screen", async ({ page }) => {
      await page.route("**/*.reel", (route) => route.abort());
      await page.goto("/");
      const end = await page.locator("#projects").evaluate((el) => el.getBoundingClientRect().top + scrollY);
      for (let y = 0; y <= end; y += viewport.height / 10) {
        await scrollTo(page, y);
        const { covered, top } = await page.evaluate(() => ({
          covered: Number(getComputedStyle(document.querySelector(".scene-cover")!).opacity),
          top: document.querySelector("#projects")!.getBoundingClientRect().top,
        }));
        if (covered === 1) expect(top).toBeLessThan(viewport.height);
      }
    });

    test("reduced motion skips the dive and the drift", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const start = await cakeWidth(page);
      await scrollTo(page, viewport.height * 0.6);
      expect(await cakeWidth(page)).toBe(start);
      await scrollTo(page, viewport.height * 2);
      expect(await drifted(page)).toBe(0);
    });
  });
}

for (const height of [600, 720]) {
  test(`a ${height}px tall window never stretches the page while scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height });
    await page.goto("/", { waitUntil: "networkidle" });
    const tall = () => page.evaluate(() => document.documentElement.scrollHeight);
    const before = await tall();
    await scrollTo(page, 1e6);
    expect(await tall()).toBe(before);
  });
}

test("a laptop-sized window still gets the dive", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".scene")).not.toHaveAttribute("data-flat");
});

test("tabbing back to the opening brings it into view", async ({ page }) => {
  await page.goto("/");
  await scrollTo(page, 500);
  await page.locator(".hero a").first().focus();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator(".hero")).toHaveCSS("opacity", "1");
});

test("hidden opening links cannot be clicked mid-dive", async ({ page }) => {
  await page.goto("/");
  const box = (await page.locator(".hero a").first().boundingBox())!;
  await scrollTo(page, 450);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/$/);
});

test("the mini cake shows the layer being read and jumps to others", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".gauge")).toBeHidden();
  await page.locator(".hero").getByRole("link", { name: "See my projects" }).click();
  await expect(page.locator('.gauge a[href="#projects"]')).toHaveAttribute("aria-current", "true");
  await page.locator('.gauge a[href="#about"]').click();
  await expect(page.locator("#about h2")).toBeInViewport();
  await expect(page.locator(".gauge a[aria-current]")).toHaveAttribute("href", "#about");
});

test("the berry reaches the plate at the end", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await scrollTo(page, 1e6);
  await expect(page.locator(".gauge-depth")).toHaveText("240 mm");
});

for (const [width, height] of [[390, 664], [390, 740], [360, 664]] as const) {
  test(`the opening leaves room for the dive on a ${width} by ${height} phone`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-side", "dark");
    await expect(page.locator("[data-flat]")).toHaveCount(0);
  });
}
