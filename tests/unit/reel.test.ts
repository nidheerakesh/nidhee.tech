import { expect, test } from "vitest";
import { filmBox } from "@/lib/dive";
import { unpack } from "@/lib/reel";

test("a pack comes apart into the pictures that went in", async () => {
  const parts = [[1, 2, 3], [4], [5, 6]];
  const head = new Uint32Array([parts.length, ...parts.map((p) => p.length)]);
  const pack = new Uint8Array([...new Uint8Array(head.buffer), ...parts.flat()]);
  const blobs = unpack(pack.buffer);
  expect(await Promise.all(blobs.map(async (b) => [...new Uint8Array(await b.arrayBuffer())]))).toEqual(parts);
});

const cake = { x: 700, y: 80, width: 480, height: 560 };

test("the film starts exactly on the still cake", () => {
  const box = filmBox(0, cake, { x: 0, y: 0, width: 1280, height: 736 }, 1.6);
  expect(box.height).toBe(cake.height);
  expect(box.x + box.width / 2).toBe(cake.x + cake.width / 2);
  expect(box.y).toBe(cake.y);
});

test.each([[1280, 736, 1.6], [2560, 1376, 1.6], [390, 780, 6 / 7], [320, 600, 6 / 7]])("the film ends covering a %i by %i screen", (width, height, shape) => {
  const box = filmBox(1, cake, { x: 0, y: 0, width, height }, shape);
  expect(box.x).toBeLessThanOrEqual(0.01);
  expect(box.y).toBeLessThanOrEqual(0.01);
  expect(box.x + box.width).toBeGreaterThanOrEqual(width - 0.01);
  expect(box.y + box.height).toBeGreaterThanOrEqual(height - 0.01);
});
