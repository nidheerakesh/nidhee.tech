import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Cake } from "@/components/cake";
import { sections } from "@/content/sections";

const ids = sections.map((s) => s.id);
const hrefs = (html: string) => [...html.matchAll(/href="(#[^"]+)"/g)].map((m) => m[1]);

test("every layer has a labelled link, top to bottom", () => {
  const html = renderToStaticMarkup(<Cake sections={sections} />);
  expect(hrefs(html)).toEqual(ids.map((id) => `#${id}`));
  for (const s of sections) expect(html).toContain(`aria-label="${s.label}"`);
});

test("removing a section removes its layer and label", () => {
  const html = renderToStaticMarkup(<Cake sections={sections.filter((s) => s.id !== "research")} />);
  expect(hrefs(html)).toHaveLength(5);
  expect(html).not.toContain("research");
});
