import { expect, test } from "vitest";
import snapshot from "@/content/figures.snapshot.json";
import { loadFigures, parseFigures } from "@/lib/figures";

const oss = { merged: 31, repos: 9, top: [{ repo: "tqec/tqec", merged: 2, prs: 2 }] };
const github = { contributions: 1700 };
const stats = { LeetCode: { solved: 110 }, Codeforces: { rating: 900 }, CodeChef: { rating: 1100 } };

const serve = (files: Record<string, unknown>): typeof fetch => async (input) => {
  const name = String(input).split("/").pop()!.replace(".json", "");
  return new Response(JSON.stringify(files[name]));
};

test("reads the figures it needs", () => {
  expect(parseFigures(oss, github, stats)).toEqual({
    mergedPrs: 31, prRepos: 9, contributions: 1700, leetcodeSolved: 110,
    codeforcesRating: 900, codechefRating: 1100, topRepos: [{ repo: "tqec/tqec", merged: 2 }],
  });
});

test.each([
  ["a number stored as text", { ...oss, merged: "30" }, github, stats],
  ["a zero total", { ...oss, merged: 0 }, github, stats],
  ["a missing file", undefined, github, stats],
  ["a missing field", oss, {}, stats],
  ["a missing site", oss, github, { LeetCode: { solved: 1 } }],
  ["an empty repo list", { ...oss, top: [] }, github, stats],
  ["a malformed repo list", { ...oss, top: [{ repo: 4 }] }, github, stats],
])("rejects %s", (_, a, b, c) => {
  expect(() => parseFigures(a, b, c)).toThrow();
});

test("uses live figures when they are valid", async () => {
  await expect(loadFigures(serve({ oss, github, stats }))).resolves.toMatchObject({ mergedPrs: 31 });
});

test("falls back to the whole saved copy on any failure", async () => {
  await expect(loadFigures(async () => { throw new Error("offline"); })).resolves.toEqual(snapshot);
  await expect(loadFigures(async () => new Response("{}"))).resolves.toEqual(snapshot);
  await expect(loadFigures(async () => new Response("<html>"))).resolves.toEqual(snapshot);
  await expect(loadFigures(async () => new Response("", { status: 500 }))).resolves.toEqual(snapshot);
  await expect(loadFigures(serve({ oss, github, stats: {} }))).resolves.toEqual(snapshot);
});
