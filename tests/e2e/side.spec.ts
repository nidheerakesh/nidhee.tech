import { expect, test, type Page } from "@playwright/test";

const side = (page: Page) => page.locator("html").getAttribute("data-side");
const toSweet = (page: Page) => page.getByRole("button", { name: "Switch to sweet side" });
const toDark = (page: Page) => page.getByRole("button", { name: "Switch to dark side" });

test("switches, renames itself and is remembered", async ({ page }) => {
  await page.goto("/");
  await toSweet(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  await expect(toDark(page)).toBeVisible();
  await page.reload();
  expect(await side(page)).toBe("sweet");
});

test("two quick presses end on the last side asked for, with nothing stuck", async ({ page }) => {
  await page.goto("/");
  await expect(toSweet(page)).toBeVisible();
  await page.evaluate(async () => {
    const button = document.querySelector<HTMLButtonElement>("[data-side-switch]")!;
    button.click();
    await new Promise((r) => setTimeout(r, 100));
    button.click();
  });
  await page.waitForTimeout(1200);
  expect(await side(page)).toBe("dark");
  expect(await page.evaluate(() => localStorage.getItem("side"))).toBe("dark");
  await toSweet(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
});

test("presses in the same instant still cancel out", async ({ page }) => {
  await page.goto("/");
  await expect(toSweet(page)).toBeVisible();
  await page.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>("[data-side-switch]")!;
    button.click();
    button.click();
  });
  await page.waitForTimeout(1200);
  expect(await side(page)).toBe("dark");
});

test("works when the browser blocks storage", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await page.goto("/");
  expect(await side(page)).toBe("dark");
  await toSweet(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  expect(errors).toEqual([]);
});

test("a stored side is set before the page paints", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("side", "sweet");
    document.addEventListener("DOMContentLoaded", () => {
      (window as unknown as { early: string | undefined }).early = document.documentElement.dataset.side;
    });
  });
  await page.goto("/");
  expect(await page.evaluate(() => (window as unknown as { early: string }).early)).toBe("sweet");
});

test("reduced motion swaps without the turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    (window as unknown as { cuts: number }).cuts = 0;
    document.startViewTransition = (() => { (window as unknown as { cuts: number }).cuts++; }) as never;
  });
  await page.goto("/");
  await toSweet(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  expect(await page.evaluate(() => (window as unknown as { cuts: number }).cuts)).toBe(0);
});

test("works in browsers without view transitions", async ({ page }) => {
  await page.addInitScript(() => { (document as unknown as { startViewTransition: undefined }).startViewTransition = undefined; });
  await page.goto("/");
  await toSweet(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
});

test("switching rips the old side off, then leaves nothing behind", async ({ page }) => {
  await page.goto("/");
  await toSweet(page).click();
  const cuts = () => page.evaluate(() => document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement).filter((p) => p?.startsWith("::view-transition")));
  await expect.poll(cuts, { intervals: [20] }).toEqual(expect.arrayContaining(["::view-transition-old(root)", "::view-transition-new(fibre)"]));
  await expect.poll(cuts, { timeout: 4000 }).toEqual([]);
  await expect(page.locator("html")).not.toHaveAttribute("data-tearing");
  await expect(page.locator(".torn").first()).toBeHidden();
});

test("the button on the cover tears to the other side too", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Tear the page to its other side" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
});

for (const width of [1280, 768, 390, 320]) {
  test(`the doll never covers the words at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const clear = await page.evaluate(() => {
      const box = (e: Element) => e.getBoundingClientRect();
      const doll = box(document.querySelector(".doll")!);
      return [...document.querySelectorAll(".note, .why, .cake-label")].map(box).every((b) => b.right <= doll.left || b.left >= doll.right || b.bottom <= doll.top || b.top >= doll.bottom);
    });
    expect(clear).toBe(true);
  });
}
