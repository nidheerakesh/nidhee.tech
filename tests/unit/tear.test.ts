import { expect, test } from "vitest";
import { FIBRE, edge, kept, rip, strip } from "@/lib/tear";

const SIZES = [[320, 700], [390, 1100], [1280, 800], [2560, 1400]] as const;

test("the same seed always rips the same way", () => {
  expect(rip(20, 4)).toEqual(rip(20, 4));
  expect(rip(20, 4)).not.toEqual(rip(20, 5));
});

test.each(SIZES)("a %i by %i page starts whole and ends gone, fibre included", (w, h) => {
  expect(Math.min(...edge(w, h, 0).map(([x]) => x))).toBeGreaterThanOrEqual(w);
  expect(Math.max(...edge(w, h, 1, FIBRE).map(([x]) => x))).toBeLessThanOrEqual(0);
});

test.each(SIZES)("the edge only ever moves one way across %i by %i", (w, h) => {
  const middle = (t: number) => edge(w, h, t)[28]![0];
  for (let t = 0.05; t <= 1; t += 0.05) expect(middle(t)).toBeLessThan(middle(t - 0.05));
});

test("every frame has the same number of points, so the browser can move between them", () => {
  const count = (shape: string) => shape.split(",").length;
  expect(count(kept(1280, 800, 0))).toBe(count(kept(1280, 800, 0.6)));
  expect(count(strip(1280, 800, 0, 0, 20))).toBe(count(strip(1280, 800, 1, 0, 20)));
});
