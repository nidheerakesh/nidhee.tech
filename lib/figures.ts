import snapshot from "@/content/figures.snapshot.json";
import type { Figures } from "@/content/types";

const SOURCE = "https://raw.githubusercontent.com/nidheerakesh/nidheerakesh/master/.github/data";
const TIMEOUT_MS = 8000;

function read(source: unknown, ...path: string[]): unknown {
  return path.reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], source);
}

function count(source: unknown, ...path: string[]): number {
  const value = read(source, ...path);
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`Expected a positive number at ${path.join(".")}`);
  }
  return value;
}

/** Throws unless every figure is present and usable. */
export function parseFigures(oss: unknown, github: unknown, stats: unknown): Figures {
  const top = read(oss, "top");
  if (!Array.isArray(top) || top.length === 0) throw new Error("Expected a list at top");
  return {
    mergedPrs: count(oss, "merged"),
    prRepos: count(oss, "repos"),
    contributions: count(github, "contributions"),
    leetcodeSolved: count(stats, "LeetCode", "solved"),
    codeforcesRating: count(stats, "Codeforces", "rating"),
    codechefRating: count(stats, "CodeChef", "rating"),
    topRepos: top.map((entry) => {
      const repo = read(entry, "repo");
      if (typeof repo !== "string") throw new Error("Expected a repo name");
      return { repo, merged: count(entry, "merged") };
    }),
  };
}

/** Runs at build time. Any problem returns the saved copy, whole, so figures never mix or go blank. */
export async function loadFigures(fetcher: typeof fetch = fetch): Promise<Figures> {
  try {
    const [oss, github, stats] = await Promise.all(
      ["oss", "github", "stats"].map(async (name) => {
        const response = await fetcher(`${SOURCE}/${name}.json`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!response.ok) throw new Error(`${name}.json returned ${response.status}`);
        return response.json() as Promise<unknown>;
      }),
    );
    return parseFigures(oss, github, stats);
  } catch (error) {
    console.warn("Using saved figures:", error instanceof Error ? error.message : error);
    return snapshot;
  }
}
