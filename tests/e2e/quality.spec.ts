import AxeBuilder from "@axe-core/playwright";
import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/projects/apksentinel/", "/projects/quantum-volatility/", "/projects/crypto-graph/", "/projects/loom/", "/projects/sahayi/"];
const SIDES = ["sweet", "dark"] as const;

const open = async (page: Page, path: string, side: (typeof SIDES)[number]) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((s) => localStorage.setItem("side", s), side);
  await page.goto(path);
};
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const path of PAGES) {
  for (const side of SIDES) {
    test(`${path} ${side}: accessible`, async ({ page }) => {
      await open(page, path, side);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    });

    test(`${path} ${side}: fits every width and large text`, async ({ page }) => {
      await open(page, path, side);
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await overflow(page), `${width}px`).toBeLessThanOrEqual(0);
      }
      await page.addStyleTag({ content: "html{font-size:200%!important}" });
      for (const width of [360, 640]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await overflow(page), `200% text at ${width}px`).toBeLessThanOrEqual(0);
      }
      const clash = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll(".site-header-row > *")].map((e) => e.getBoundingClientRect()).filter((b) => b.width);
        return boxes.some((a, i) => boxes.slice(i + 1).some((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
      });
      expect(clash).toBe(false);
    });
  }

  test(`${path}: described for search and sharing`, async ({ page }) => {
    await page.goto(path);
    expect(await page.title()).toMatch(path === "/" ? /^Nidhi Rakesh/ : /\| Nidhi Rakesh$/);
    expect((await page.locator('meta[name="description"]').getAttribute("content"))!.length).toBeGreaterThan(40);
    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!);
    expect(image.origin).toBe("https://nidhee.tech");
    expect(existsSync(`out${image.pathname}`)).toBe(true);
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe(`https://nidhee.tech${path}`);
  });
}

for (const side of SIDES) {
  test(`${side}: the keyboard reaches everything, visibly`, async ({ page }) => {
    await open(page, "/", side);
    const seen = new Set<string>();
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press("Tab");
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | SVGAElement;
        if (el === document.body) return null;
        const shown = (node: Element | null) => !!node && getComputedStyle(node).outlineStyle !== "none";
        const ring = shown(el) || shown(el.closest(".entry")) ||
          (el.matches(".cake-label") && getComputedStyle(el.querySelector("rect")!).stroke !== "none");
        return { key: el.getAttribute("href") ?? "switch", ring };
      });
      if (!stop) break;
      expect(stop.ring, stop.key).toBe(true);
      seen.add(stop.key);
    }
    for (const key of ["switch", "/NidhiRakesh_Resume.pdf", "#projects", "#experience", "#open-source", "#research", "#awards", "#about", "/projects/loom/"]) {
      expect(seen).toContain(key);
    }
  });
}
