import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Hero } from "@/components/sections/hero";
import { keepers } from "@/content/keepers";
import { sections } from "@/content/sections";

test("the cover has a labelled link for every page, top to bottom", () => {
  const html = renderToStaticMarkup(<Hero />);
  expect([...html.matchAll(/href="(#[^"]+)" class="cake-label"/g)].map((m) => m[1])).toEqual(sections.map((s) => `#${s.id}`));
  for (const s of sections) expect(html).toContain(`aria-label="${s.label}"`);
});

test("the cake has berries on the sweet side only", () => {
  const html = renderToStaticMarkup(<Hero />);
  const cake = html.slice(html.indexOf("art-cake"), html.indexOf("</svg>", html.indexOf("art-cake")));
  const berries = [...cake.matchAll(/class="(cut (?:rose|plum|leaf)[^"]*)"/g)].map((m) => m[1]!);
  expect(berries).toHaveLength(10);
  for (const kind of berries) expect(kind).toContain("sweet");
});

test("every page has one toy on each side", () => {
  for (const { toys } of Object.values(keepers)) {
    for (const side of ["sweet", "dark"]) expect(toys.filter((t) => !t.side || t.side === side)).toHaveLength(1);
  }
});
