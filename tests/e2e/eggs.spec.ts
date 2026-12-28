import { expect, test, type Page } from "@playwright/test";

const open = async (page: Page, side: "sweet" | "dark") => {
  await page.addInitScript((s) => localStorage.setItem("side", s), side);
  await page.goto("/", { waitUntil: "networkidle" });
};

test("each page has a toy that talks when squeezed, then goes quiet", async ({ page }) => {
  await open(page, "sweet");
  await expect(page.locator(".plush button")).toHaveCount(7);
  const cat = page.getByRole("button", { name: "Squeeze the cat" });
  await cat.scrollIntoViewIfNeeded();
  await cat.click();
  const says = page.locator("#research .plush-says");
  await expect(says).toContainText("The simple model won");
  await expect(says).toBeEmpty({ timeout: 8000 });
});

test("the last page swaps its strawberry for a rubber duck on the dark side", async ({ page }) => {
  await open(page, "dark");
  await expect(page.getByRole("button", { name: "Squeeze the rubber duck" })).toBeVisible();
  await expect(page.locator(".art-strawberry").first()).toBeHidden();
});

for (const side of ["sweet", "dark"] as const) for (const [width, height] of [[1280, 800], [768, 900], [390, 844], [320, 700]] as const) {
  test(`${side}: toys and drawings never cover the words at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, side);
    const hits = await page.evaluate(() => {
      const found: string[] = [];
      for (const slab of document.querySelectorAll(".sheet")) {
        const words = document.createTreeWalker(slab, NodeFilter.SHOW_TEXT);
        const things = [...slab.querySelectorAll(".plush button, .page-doodles .doodle, .sticker")].map((e) => e.getBoundingClientRect()).filter((b) => b.width);
        while (words.nextNode()) {
          if (words.currentNode.parentElement!.closest(".sr-only, .plush")) continue;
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

test("typing cake makes toys rain, and they clear away", async ({ page }) => {
  await open(page, "sweet");
  await page.keyboard.type("cake");
  await expect(page.locator(".toy-rain > span")).toHaveCount(26);
  await expect(page.locator(".toy-rain")).toHaveCount(0, { timeout: 8000 });
});

test("nothing rains with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "sweet");
  await page.keyboard.type("cake");
  await expect(page.locator(".toy-rain")).toHaveCount(0);
});

test("typing sudo hire nidhi on the dark side grants access", async ({ page }) => {
  await open(page, "dark");
  await page.keyboard.type("sudo hire nidhi");
  await expect(page.locator(".hired")).toContainText("Access granted");
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".hired")).toHaveCount(0);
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

test("the dark side has no cake, and typing bug rains bugs", async ({ page }) => {
  await open(page, "dark");
  await expect(page.locator(".art-cake")).toBeHidden();
  await expect(page.locator(".art-evidence")).toBeVisible();
  expect((await page.locator("main").innerText()).toLowerCase()).not.toMatch(/cake|bak(e|ing)/);
  await page.keyboard.type("cake");
  await expect(page.locator(".toy-rain")).toHaveCount(0);
  await page.keyboard.type("bug");
  await expect(page.locator(".toy-rain > span")).toHaveCount(26);
});
