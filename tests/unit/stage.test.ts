import { expect, test } from "vitest";
import { sectionShift } from "@/components/cake-stage";

test("a layer is home when its section is off screen", () => {
  expect(sectionShift(900, 600, 800)).toBe(0);
  expect(sectionShift(-700, 600, 800)).toBe(0);
});

test("a layer is fully out when its section is centred", () => {
  expect(sectionShift(100, 600, 800)).toBe(1);
});

test("it moves evenly in between", () => {
  expect(sectionShift(450, 600, 800)).toBeCloseTo(0.5);
});
