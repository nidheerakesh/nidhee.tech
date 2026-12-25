import { expect, test } from "@playwright/test";

const HEADINGS = ["Projects", "Experience", "Open source", "Research", "Awards", "About me"];

test("sections appear in order", async ({ page }) => {
  await page.goto("/");
  const names = await page.locator("main h2 .sr-only").allTextContents();
  expect(names).toEqual(HEADINGS);
});

test("both sides hold the same facts and links", async ({ page }) => {
  const facts = () => page.evaluate(() => {
    const main = document.querySelector("main")!;
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    const text: string[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement!.closest(".on-sweet, .on-dark") && node.parentElement!.getClientRects().length) text.push(node.textContent!);
    }
    return { text, links: [...document.querySelectorAll("a")].filter((a) => a.getClientRects().length).map((a) => a.href) };
  });
  await page.goto("/");
  const sweet = await facts();
  await page.getByRole("button", { name: "Switch to dark side" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "dark");
  await page.waitForTimeout(1000);
  expect(await facts()).toEqual(sweet);
  expect(sweet.text.length).toBeGreaterThan(100);
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test(`first screen at ${viewport.width}px has the résumé, projects and cake`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator(".hero").getByRole("link", { name: "Résumé" })).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".hero").getByRole("link", { name: "See my projects" })).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".cake")).toBeInViewport({ ratio: 0.3 });
  });
}

test("empty certifications are not mentioned", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main")).not.toContainText(/certification/i);
});

test("a direct link lands on its section with the matching layer out", async ({ page }) => {
  await page.goto("/#open-source");
  await expect(page.locator("#open-source h2")).toBeInViewport();
  await expect(page.locator('.cake-label[href="#open-source"]')).toHaveAttribute("aria-current", "true");
  await expect(page.locator(".cake-label[aria-current]")).toHaveCount(1);
});

test("choosing a label goes to its section", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Awards", exact: true }).last().click();
  await expect(page.locator("#awards h2")).toBeInViewport();
});

test("reduced motion keeps the cake still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#research");
  await expect(page.locator('.cake-label[href="#research"]')).toHaveAttribute("aria-current", "true");
  const moved = await page.locator('g.layer[data-layer="research"]').evaluate((g) => getComputedStyle(g).transform);
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(moved);
});

test("nothing waits for a scroll to become visible", async ({ page }) => {
  await page.goto("/");
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll("main h2, main h3, main p, main li")].filter((el) => {
      for (let node: Element | null = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.opacity !== "1" || style.visibility !== "visible" || style.clipPath !== "none") return true;
      }
      return false;
    }).length);
  expect(hidden).toBe(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("everything is still there, minus the switch", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main h2")).toHaveCount(6);
    for (const h of await page.locator("main h2").all()) await expect(h).toBeVisible();
    await expect(page.locator(".hero").getByRole("link", { name: "Résumé" })).toBeVisible();
    await expect(page.locator("[data-side-switch]")).toBeHidden();
  });
});
