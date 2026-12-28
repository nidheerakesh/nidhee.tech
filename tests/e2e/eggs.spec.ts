import { expect, test, type Page } from "@playwright/test";

const open = async (page: Page, side: "sweet" | "dark") => {
  await page.addInitScript((s) => localStorage.setItem("side", s), side);
  await page.goto("/", { waitUntil: "networkidle" });
};

test("each layer has a plush toy that talks when squeezed, then goes quiet", async ({ page }) => {
  await open(page, "sweet");
  await expect(page.locator(".plush button")).toHaveCount(6);
  const cat = page.getByRole("button", { name: "Squeeze the plush cat" });
  await cat.scrollIntoViewIfNeeded();
  await cat.click();
  const says = page.locator("#research .plush-says");
  await expect(says).toContainText("The simple model won");
  await expect(says).toBeEmpty({ timeout: 8000 });
});

test("the plush toys and the drawings stay on the sweet side", async ({ page }) => {
  await open(page, "dark");
  for (const what of [".plush", ".doodles", ".shelf"]) await expect(page.locator(what).first()).toBeHidden();
  const shown = await page.locator('img[src*="berry"]').evaluateAll((all) => all.filter((img) => img.getClientRects().length).length);
  expect(shown).toBe(0);
});

for (const [width, height] of [[1280, 800], [390, 844], [320, 700]] as const) {
  test(`toys and drawings never cover the words at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "sweet");
    const hits = await page.evaluate(() => {
      const found: string[] = [];
      for (const slab of document.querySelectorAll(".slab")) {
        const words = document.createTreeWalker(slab.querySelector(".layer-section")!, NodeFilter.SHOW_TEXT);
        const things = [...slab.querySelectorAll(".plush button, .page-doodles .doodle")].map((e) => e.getBoundingClientRect()).filter((b) => b.width);
        while (words.nextNode()) {
          if (words.currentNode.parentElement!.closest(".sr-only")) continue;
          const range = document.createRange();
          range.selectNodeContents(words.currentNode);
          for (const w of range.getClientRects()) {
            // Slivers do not count: the pictures have clear edges.
            if (things.some((b) => Math.min(w.right, b.right) - Math.max(w.left, b.left) > 6 && Math.min(w.bottom, b.bottom) - Math.max(w.top, b.top) > 6)) found.push(`${slab.id}: ${words.currentNode.textContent}`);
          }
        }
      }
      return found;
    });
    expect(hits).toEqual([]);
  });
}

test("typing cake on the sweet side makes berries rain, and they clear away", async ({ page }) => {
  await open(page, "sweet");
  await page.keyboard.type("cake");
  await expect(page.locator(".berry-rain img")).toHaveCount(26);
  await expect(page.locator(".berry-rain")).toHaveCount(0, { timeout: 8000 });
});

test("nothing rains on the dark side, or with reduced motion", async ({ page }) => {
  await open(page, "dark");
  await page.keyboard.type("cake");
  await expect(page.locator(".berry-rain")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("[data-side-switch]").click();
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  await page.keyboard.type("cake");
  await expect(page.locator(".berry-rain")).toHaveCount(0);
});

test("typing sudo bake on the dark side bakes a cake in the terminal", async ({ page }) => {
  await open(page, "dark");
  await page.keyboard.type("sudo bake");
  await expect(page.locator(".oven")).toContainText("Serves one recruiter");
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".oven")).toHaveCount(0);
});

test("five pokes make the doll dizzy, and she recovers", async ({ page }) => {
  await open(page, "dark");
  const doll = page.locator(".doll");
  for (let i = 0; i < 4; i++) await doll.click();
  await expect(doll).not.toHaveClass(/dizzy/);
  await doll.click();
  await expect(doll).toHaveClass(/dizzy/);
  await expect(doll).not.toHaveClass(/dizzy/, { timeout: 5000 });
});
