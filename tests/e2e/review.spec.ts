import { expect, test, type Page } from "@playwright/test";

const centre = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};

for (const gap of [100, 300, 600]) {
  test(`a real second click ${gap}ms into the cut switches back`, async ({ page }) => {
    await page.goto("/");
    const [x, y] = await centre(page, "[data-side-switch]");
    await page.mouse.click(x, y);
    await page.waitForTimeout(gap);
    await page.mouse.click(x, y);
    await page.waitForTimeout(1600);
    await expect(page.locator("html")).toHaveAttribute("data-side", "dark");
  });
}

test("a link clicked during the cut still works", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const link = await centre(page, ".site-header nav a:last-of-type");
  await page.mouse.click(...(await centre(page, "[data-side-switch]")));
  await page.waitForTimeout(300);
  await page.mouse.click(...link);
  await expect(page).toHaveURL(/#contact$/);
});

for (const width of [390, 1280]) {
  for (const id of ["open-source", "about"]) {
    test(`switching keeps your place in ${id} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/#${id}`);
      await page.waitForTimeout(1500);
      const top = async () => (await page.locator(`#${id} h2`).boundingBox())!.y;
      const before = await top();
      // A raw mouse click: locator.click() scrolls the page itself when a button is sticky.
      await page.mouse.click(...(await centre(page, "[data-side-switch]")));
      await page.waitForTimeout(1600);
      await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
      expect(Math.abs((await top()) - before)).toBeLessThan(16);
      await expect(page.locator(".tabs a[aria-current]")).toHaveAttribute("href", `#${id}`);
    });
  }
}

for (const id of ["projects", "research", "awards", "about"]) {
  test(`a tall screen shows the ${id} layer for its link`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 2160 });
    await page.goto(`/#${id}`);
    await expect(page.locator(".tabs a[aria-current]")).toHaveAttribute("href", `#${id}`);
  });
}

test("a header enlarged by big text does not cover headings", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.addStyleTag({ content: "html{font-size:200%!important}" });
  await page.waitForTimeout(200);
  await page.evaluate(() => document.querySelector("#projects")!.scrollIntoView({ behavior: "instant" }));
  const header = (await page.locator(".site-header").boundingBox())!;
  expect(header.y + header.height).toBeLessThanOrEqual((await page.locator("#projects").boundingBox())!.y + 1);
});

test("big text on a laptop leaves room to read", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.addStyleTag({ content: "html{font-size:200%!important}" });
  expect((await page.locator("#projects .sheet-in").boundingBox())!.width).toBeGreaterThan(500);
});

test("the missing page says so in its title", async ({ page }) => {
  await page.goto("/nope/");
  await expect(page).toHaveTitle("Page not found | Nidhi Rakesh");
});
