import { expect, test } from "@playwright/test";

const PAGES: Record<string, string[]> = {
  apksentinel: ["0.958", "84 test apps", "SentinelGraph"],
  "quantum-volatility": ["0.570", "1.196", "0.518"],
  "crypto-graph": ["0.800", "0.632", "test set"],
  loom: ["Girlathon", "No language model decides or writes it"],
  sahayi: ["97", "121", "Malayalam"],
};

for (const [slug, facts] of Object.entries(PAGES)) {
  test(`${slug} page tells the whole story`, async ({ page }) => {
    const response = await page.goto(`/projects/${slug}/`);
    expect(response!.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const fact of facts) await expect(page.locator("main")).toContainText(fact);

    const top = async (selector: string) => (await page.locator(selector).boundingBox())!.y;
    expect(await top(".metrics")).toBeLessThan(await top("#how"));
    if (await page.locator(".role").count()) expect(await top(".role")).toBeLessThan(await top("#how"));

    await expect(page.locator("figure svg[role=img]")).toHaveCount(1);
    await expect(page.getByRole("banner").getByRole("link", { name: "Résumé" })).toBeVisible();
    await page.getByRole("button", { name: "Switch to sweet side" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  });
}

test("the project list opens a project page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Crypto Graph" }).first().click();
  await expect(page.locator("h1")).toHaveText("Crypto Graph");
});

test("an unknown project shows a way home", async ({ page }) => {
  const response = await page.goto("/projects/nope/");
  expect(response!.status()).toBe(404);
  await page.getByRole("link", { name: "Back to the home page" }).click();
  await expect(page.locator("h1")).toHaveText("Nidhi Rakesh");
});

test("the résumé link opens a PDF", async ({ request }) => {
  const response = await request.get("/NidhiRakesh_Resume.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
});
