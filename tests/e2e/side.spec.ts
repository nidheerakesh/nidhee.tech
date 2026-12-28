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

test("the cake turns from its dark side to its sweet side and back", async ({ page }) => {
  await page.goto("/");
  await page.waitForResponse((r) => /\/cake\/turn(-small)?\.reel$/.test(r.url()));
  await page.waitForTimeout(500);
  const angle = () => page.locator(".cake-shot").evaluate((el) => (el as HTMLElement).dataset.turning ?? null);
  await page.mouse.click(...(await toSweet(page).boundingBox().then((b) => [b!.x + 20, b!.y + 20] as const)));
  await expect.poll(angle, { intervals: [30] }).not.toBeNull();
  await expect.poll(async () => Number(await angle()), { intervals: [30] }).toBeGreaterThan(0.3);
  await expect.poll(angle, { timeout: 4000 }).toBeNull();
  await expect(page.locator(".cake-shot img.on-sweet").first()).toBeVisible();
  await expect(page.locator(".cake-shot img.on-dark").first()).toBeHidden();
});

test("the twirl button in the opening switches sides too", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Twirl the cake to its other side" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
});

test("reduced motion never turns the cake", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(2500);
  await toSweet(page).click();
  await expect(page.locator(".cake-shot")).not.toHaveAttribute("data-turning");
});

test("the doll beside the cake wears the outfit of the side", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".doll .on-dark")).toBeVisible();
  await expect(page.locator(".doll .on-sweet")).toBeHidden();
  await page.locator("[data-side-switch]").click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  await expect(page.locator(".cake-shot")).not.toHaveAttribute("data-turning");
  await expect(page.locator(".doll .on-sweet")).toBeVisible();
  await expect(page.locator(".doll .on-dark")).toBeHidden();
  // She never covers the words or the buttons.
  const clear = await page.evaluate(() => {
    const box = (e: Element) => e.getBoundingClientRect();
    const doll = box(document.querySelector(".doll")!);
    return [...document.querySelectorAll(".hero .window, .cake-label")].map(box).every((b) => b.right <= doll.left || b.left >= doll.right || b.bottom <= doll.top || b.top >= doll.bottom);
  });
  expect(clear).toBe(true);
});
