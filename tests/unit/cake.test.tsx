import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Cake } from "@/components/cake";
import { sections } from "@/content/sections";
import { layerShapes } from "@/lib/cake-geometry";

const ids = sections.map((s) => s.id);
const hrefs = (html: string) => [...html.matchAll(/href="(#[^"]+)"/g)].map((m) => m[1]);

test("layers stack without gaps, in section order", () => {
  const shapes = layerShapes(ids, { cx: 145, top: 110, height: 52, rx: 105, ry: 14 });
  expect(shapes.map((s) => s.id)).toEqual(ids);
  shapes.forEach((shape, i) => {
    if (i > 0) expect(shape.y).toBe(shapes[i - 1]!.y + shapes[i - 1]!.height);
    expect(shape.labelY).toBeGreaterThan(shape.y);
    expect(shape.labelY).toBeLessThan(shape.y + shape.height);
  });
});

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
