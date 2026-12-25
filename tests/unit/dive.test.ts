import { expect, test } from "vitest";
import { camera, clamp } from "@/lib/dive";

test("the dive starts still and ends inside the sponge", () => {
  expect(camera(0)).toEqual({ scale: 1, pull: 0, text: 1, cover: 0 });
  const end = camera(1);
  expect(end.scale).toBeGreaterThan(10);
  expect(end).toMatchObject({ pull: 1, text: 0, cover: 1 });
});

test("the zoom only ever moves forward", () => {
  const scales = Array.from({ length: 21 }, (_, i) => camera(i / 20).scale);
  expect([...scales].sort((a, b) => a - b)).toEqual(scales);
});

test("clamp keeps progress between 0 and 1", () => {
  expect([clamp(-2), clamp(0.4), clamp(9)]).toEqual([0, 0.4, 1]);
});
