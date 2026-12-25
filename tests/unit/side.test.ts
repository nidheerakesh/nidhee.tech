import { expect, test } from "vitest";
import { readSide, saveSide } from "@/lib/side";

const holding = (value: string | null) => ({ getItem: () => value });
const blocked = {
  getItem: () => { throw new Error("blocked"); },
  setItem: () => { throw new Error("blocked"); },
};

test("reads a stored side", () => {
  expect(readSide(holding("dark"))).toBe("dark");
  expect(readSide(holding("sweet"))).toBe("sweet");
});

test("anything else means sweet", () => {
  expect(readSide(holding(null))).toBe("sweet");
  expect(readSide(holding("pink"))).toBe("sweet");
  expect(readSide(null)).toBe("sweet");
  expect(readSide(blocked)).toBe("sweet");
});

test("saving never throws", () => {
  expect(() => saveSide(blocked, "dark")).not.toThrow();
  expect(() => saveSide(null, "dark")).not.toThrow();
});
