import { expect, test } from "vitest";
import { awards, certifications } from "@/content/awards";
import { experience } from "@/content/experience";
import { otherPulls, pulls } from "@/content/open-source";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { sections } from "@/content/sections";

const everything = JSON.stringify({ awards, certifications, experience, pulls, otherPulls, profile, projects, sections });

test("sections follow the order in the spec", () => {
  expect(sections.map((s) => s.id)).toEqual(["projects", "experience", "open-source", "research", "awards", "about"]);
});

test("the five featured projects come in résumé order and are complete", () => {
  const featured = projects.filter((p) => p.featured);
  expect(featured.map((p) => p.slug)).toEqual(["apksentinel", "quantum-volatility", "crypto-graph", "loom", "sahayi"]);
  for (const p of featured) {
    expect(p.problem, p.slug).toBeTruthy();
    expect(p.how?.length, p.slug).toBeGreaterThan(1);
    expect(p.limitations?.length, p.slug).toBeGreaterThan(0);
    expect(p.headline, p.slug).toBeTruthy();
  }
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
});

test("every link is https", () => {
  for (const { href } of [...projects.flatMap((p) => p.links), ...pulls, ...otherPulls, ...profile.links]) {
    expect(new URL(href).protocol).toMatch(/^(https|mailto):$/);
  }
});

test("no phone number appears in the content", () => {
  expect(everything).not.toMatch(/\+?91[-\s]?\d{10}|\b\d{10}\b/);
});

test("Crypto Graph reports that the baseline won, with its caveat", () => {
  const metrics = projects.find((p) => p.slug === "crypto-graph")!.metrics;
  expect(metrics.find((m) => m.label.includes("XGBoost"))?.value).toBe("0.800");
  const sage = metrics.find((m) => m.label.includes("GraphSAGE"));
  expect(sage?.value).toBe("0.632");
  expect(sage?.caveat).toMatch(/test set/);
});

test("APKSentinel says who built it", () => {
  expect(projects.find((p) => p.slug === "apksentinel")!.role).toMatch(/^My own project/);
});

test("certifications stay empty until some are supplied", () => {
  expect(certifications).toEqual([]);
});

test("scores on the home page carry their caveat", () => {
  const note = (slug: string) => projects.find((p) => p.slug === slug)!.note;
  expect(note("apksentinel")).toMatch(/84 test apps/);
  expect(note("quantum-volatility")).toMatch(/classical/i);
  expect(projects.find((p) => p.slug === "crypto-graph")!.headline).toMatch(/XGBoost/);
});

test("the Loom role matches its commit history", () => {
  const { role } = projects.find((p) => p.slug === "loom")!;
  expect(role).toMatch(/^I designed and built all of Loom/);
  expect(role).toMatch(/team of three, with Niveditha G\. S\. and Anjana Nandakumar/);
});
