# Cake portfolio implementation plan

Work through the tasks in order, ticking each step. Every task ends in a commit on `cake-revamp`.

**Goal:** Replace nidhee.tech with a cake cross-section portfolio that has a sweet side and a dark developer side.

**Architecture:** A statically exported Next.js site. Typed content files feed one set of server-rendered sections. `data-side` on `<html>` selects the presentation through CSS, so both sides share the same DOM and facts. Two small client components handle the switch and the scroll-linked cake.

**Tech stack:** Next.js 16.5, React 19.3, TypeScript 5.9, Tailwind CSS 4.3, Vitest 5.1, Playwright 1.63.0, @axe-core/playwright 4.14, Fontsource.

**Spec:** `docs/specs/2026-12-25-cake-portfolio-design.md`. Read it first; it owns all copy, colours and facts.

**Not in this plan:** the GitHub README restyle. It gets its own plan once the site is live.

## Global constraints

- Static export only (`output: "export"`) to GitHub Pages. Keep `public/CNAME` containing `nidhee.tech`.
- Node 22 in CI. TypeScript strict mode.
- Both sides show the same facts, numbers, links and section order.
- No phone number anywhere, including inside the résumé PDF.
- No emoji, gradients, glows, glass effects or handwriting fonts.
- Bodoni Moda only at 32px and above. Body text at least 16px, lines up to 62 characters.
- Animate only transform, opacity and clip-path. Never hijack scrolling or hide content until scroll.
- Home page JavaScript under 180 KB compressed. Browsers call no outside APIs.
- Commits use Nidhi's name and email. No AI tool is named or credited in code, commits or docs.
- Unconfirmed items in spec section 10 stay out of the page.

## Review focus

1. Browser storage is blocked (private mode): the site loads sweet, and the switch still works for that visit. Task 3.
2. The switch is pressed again during a knife cut: it ends on the last side asked for, with no stuck overlay. Task 3.
3. The figures file is reachable but malformed or missing a field: the saved copy is used, never zeros or `undefined`. Task 2.
4. A visitor opens a direct link such as `/#open-source`: the section heading is visible and the matching layer is active. Task 5.
5. Text is zoomed to 200% or the screen is 360px wide: nothing overlaps or scrolls sideways. Task 7.

## Files

```
app/layout.tsx  app/page.tsx  app/globals.css  app/not-found.tsx
app/projects/[slug]/page.tsx
components/side-switch.tsx   switch button and knife cut
components/side-text.tsx     one meaning, two visible wordings
components/cake.tsx          pure SVG drawing
components/cake-stage.tsx    active layer and scroll position
components/site-header.tsx
components/sections/{hero,projects,experience,open-source,research,awards,about}.tsx
content/{types,sections,profile,projects,experience,open-source,awards}.ts
content/figures.snapshot.json
lib/{side,cake-geometry,figures}.ts
tests/unit/*.test.ts   tests/e2e/*.spec.ts
.github/workflows/deploy.yml
```

Remove `index.html`, `src/` and the Vite dependency in Task 1.

---

### Task 1: Project base and visual tokens

**Files:** Create `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `tests/e2e/base.spec.ts`. Modify `.gitignore`. Delete the Vite site.

**Produces:** CSS variables `--ground --surface --ink --muted --accent --on-accent --layer-a --layer-b --cream --icing --icing-top --font-display --font-body --font-mono`, set under `[data-side="sweet"]` and `[data-side="dark"]`. Scripts `dev`, `build`, `test`, `test:e2e`, `typecheck`. The e2e server serves the built `out/` folder.

- [x] **Step 1:** Write the failing test.

```ts
test("sweet is the default and tokens match the spec", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-side", "sweet");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(251, 243, 245)");
  await expect(page.locator("body")).toHaveCSS("font-size", "16px");
});
```

- [x] **Step 2:** Run `npm run test:e2e -- base --trace off`. Expected: fails, no app yet.
- [x] **Step 3:** Set up the app. `next.config.ts`: `output: "export"`, `trailingSlash: true`, `images.unoptimized: true`. Copy all token values from the table in spec section 5. Load Bodoni Moda 600 italic, Plex Sans 400/600 and Plex Mono 400/600 from Fontsource packages, so the build needs no font download. `<html lang="en" data-side="sweet">`.
- [x] **Step 4:** Run `npm run typecheck && npm run build && npm run test:e2e -- base --trace off`. Expected: passes, and `out/index.html` and `out/CNAME` exist.
- [x] **Step 5:** Commit: `feat: replace vite site with next.js base`.

### Task 2: Content and live figures

**Files:** Create everything in `content/`, `lib/figures.ts`, `tests/unit/content.test.ts`, `tests/unit/figures.test.ts`.

**Produces:**

```ts
type SectionId = "projects" | "experience" | "open-source" | "research" | "awards" | "about";
interface Section { id: SectionId; label: string; sweet: string; dark: string }
interface Metric { label: string; value: string; caveat?: string }
interface Link { label: string; href: string }
interface Project {
  slug: string; title: string; summary: string; featured: boolean; stack: string[];
  links: Link[]; metrics: Metric[]; problem?: string; how?: string[];
  limitations?: string[]; role?: string; history?: string; award?: string;
}
interface Award { title: string; event: string; result: string; year?: number }
interface Certification { name: string; issuer: string; date: string; href: string }
interface Figures {
  mergedPrs: number; prRepos: number; contributions: number; leetcodeSolved: number;
  codeforcesRating: number; codechefRating: number;
  topRepos: { repo: string; merged: number }[];
}
export const sections: Section[]; export const projects: Project[];
export const awards: Award[]; export const certifications: Certification[];
export function parseFigures(oss: unknown, github: unknown, stats: unknown): Figures; // throws if invalid
export async function loadFigures(fetcher?: typeof fetch): Promise<Figures>;          // never throws
```

- [x] **Step 1:** Write the failing tests.

```ts
expect(sections.map(s => s.id)).toEqual(["projects","experience","open-source","research","awards","about"]);
expect(projects.filter(p => p.featured).map(p => p.slug)).toEqual(["apksentinel","quantum-volatility","crypto-graph","loom","sahayi"]);
expect(certifications).toEqual([]);
// every featured project has problem, how and limitations, and every href is https
// JSON.stringify of all content does not match /\+?91[-\s]?\d{10}|\b\d{10}\b/
// crypto-graph metrics include XGBoost F1 "0.800" and GraphSAGE F1 "0.632" with a caveat

expect(parseFigures(oss, github, stats)).toMatchObject({ mergedPrs: 30, prRepos: 8, leetcodeSolved: 104 });
expect(() => parseFigures({ merged: "30" }, github, stats)).toThrow();
await expect(loadFigures(async () => { throw new Error("offline"); })).resolves.toEqual(snapshot);
await expect(loadFigures(async () => new Response("{}"))).resolves.toEqual(snapshot);
await expect(loadFigures(async () => new Response("", { status: 500 }))).resolves.toEqual(snapshot);
```

- [x] **Step 2:** Run `npm test`. Expected: fails, modules missing.
- [x] **Step 3:** Write the content from spec section 7. `role` stays undefined for team projects until Nidhi confirms it; the page then omits that heading.
- [x] **Step 4:** Implement the figures loader. Source: `https://raw.githubusercontent.com/nidheerakesh/nidheerakesh/master/.github/data/{oss,github,stats}.json`. Time out after 8 seconds. Any failure returns the whole snapshot, never a mix.
- [x] **Step 5:** Run `npm test`. Expected: passes.
- [x] **Step 6:** Commit: `feat: add portfolio content and figures loader`.

### Task 3: Side switch and knife cut

**Files:** Create `lib/side.ts`, `components/side-switch.tsx`, `components/side-text.tsx`, `tests/unit/side.test.ts`, `tests/e2e/side.spec.ts`. Modify `app/layout.tsx`, `app/globals.css`, `app/page.tsx`.

**Produces:**

```ts
type Side = "sweet" | "dark";
export const SIDE_KEY = "side";
export function readSide(storage: Pick<Storage,"getItem"> | null): Side;            // invalid or throwing: "sweet"
export function saveSide(storage: Pick<Storage,"setItem"> | null, side: Side): void; // never throws
export function SideSwitch(): JSX.Element;
export function SideText(p: { sweet: string; dark: string }): JSX.Element;
```

`SideText` renders both wordings, hides the inactive one with CSS, marks both `aria-hidden`, and adds the sweet wording as visually hidden text for screen readers.

- [x] **Step 1:** Write the failing unit tests: `readSide` returns `"dark"` for a stored `"dark"`, and `"sweet"` for `null`, `"pink"` and a storage whose `getItem` throws. `saveSide` does not throw when `setItem` throws.
- [x] **Step 2:** Write the failing browser tests.

```ts
// press "Switch to dark side": data-side is "dark", button now reads "Switch to sweet side", survives reload
// two presses 100ms apart: ends on "sweet"; button still clickable afterwards
// localStorage getter throws (addInitScript): page loads sweet and the switch still works
// stored "dark": data-side is "dark" at DOMContentLoaded, before hydration
// reducedMotion "reduce": document.startViewTransition is never called
// startViewTransition removed: the switch still works
```

- [x] **Step 3:** Run both. Expected: fail.
- [x] **Step 4:** Implement. An inline script in `<head>` sets `data-side` before paint; add `suppressHydrationWarning` to `<html>`. The switch calls `document.startViewTransition`, and calls `skipTransition()` on a running one before starting the next. The new view reveals over 900ms with:

```css
@keyframes knife {
  from { clip-path: polygon(0 0, 0 0, -30% 100%, 0 100%); }
  to   { clip-path: polygon(0 0, 130% 0, 100% 100%, 0 100%); }
}
```

- [x] **Step 5:** Run `npm test && npm run build && npm run test:e2e -- side --trace off`. Expected: passes.
- [x] **Step 6:** Commit: `feat: add side switch with knife cut`.

### Task 4: Cake drawing

**Files:** Create `lib/cake-geometry.ts`, `components/cake.tsx`, `tests/unit/cake.test.tsx`.

**Consumes:** `Section`, `SectionId` from Task 2.

**Produces:**

```ts
interface LayerShape { id: SectionId; y: number; height: number; body: string; cream: string; labelY: number }
export function layerShapes(ids: SectionId[], opts: { top: number; height: number; rx: number; ry: number }): LayerShape[];
export function Cake(p: { sections: Section[]; active?: SectionId; shift?: number }): JSX.Element; // shift 0..1
export function LayerBand(p: { index: number }): JSX.Element; // phone section divider
```

- [x] **Step 1:** Write the failing tests: six shapes in section order; each `y` equals the previous `y + height`; `Cake` renders six links with hrefs `#projects` to `#about`; removing a section removes its layer and label.
- [x] **Step 2:** Run `npm test -- cake`. Expected: fails.
- [x] **Step 3:** Implement as inline SVG with a curved front, cream line under each layer, icing with drips, five berries, a plate, and leader lines to labels. Colours come only from the Task 1 variables. The dark side also shows dimension lines. Labels are at least 13px at a 360px screen. The active layer moves right by up to 28 units, scaled by `shift`.
- [x] **Step 4:** Run `npm test -- cake`. Expected: passes. Check by eye on both sides.
- [x] **Step 5:** Commit: `feat: draw cake from section list`.

### Task 5: Home page and scrolling cake

**Files:** Create `components/site-header.tsx`, `components/cake-stage.tsx`, all of `components/sections/`, `tests/unit/stage.test.ts`, `tests/e2e/home.spec.ts`. Modify `app/page.tsx`.

**Consumes:** content, `loadFigures`, `SideText`, `SideSwitch`, `Cake`, `LayerBand`.

**Produces:** `sectionShift(top: number, height: number, viewport: number): number` in `cake-stage.tsx`: 0 when the section is off screen, 1 when its middle is at the middle of the screen, linear between.

- [x] **Step 1:** Write the failing tests.

```ts
expect(sectionShift(900, 600, 800)).toBe(0);
expect(sectionShift(100, 600, 800)).toBe(1);
// headings appear in this order: projects, experience, open source, research, awards, about
// the text of <main> with SideText removed is identical on both sides, and so is the list of hrefs
// the first screen contains the résumé link, the projects link and the cake at 1280x800 and 390x844
// the word "Certifications" is absent while the list is empty
// "/#open-source": heading is in view and that cake label has aria-current="true"
// JavaScript disabled: all six headings and the résumé link are visible
// no text is transparent or clipped before scrolling
```

- [x] **Step 2:** Run them. Expected: fail.
- [x] **Step 3:** Build the header and sections to spec sections 3, 4 and 7. Projects are menu entries on the sweet side and a terminal listing on the dark side, using the same markup. Open source leads with links to merged pull requests in Cirq, Deltakit, tqec, QuTiP and Amazon Braket Examples; look up the exact URLs on GitHub and record them in `content/open-source.ts`.
- [x] **Step 4:** Build `CakeStage`: the cake is sticky beside the sections from 900px up; one scroll listener updates through `requestAnimationFrame`; reduced motion keeps `shift` at 0. The opening parts the layers once over 1.2s with the cake visible throughout. Below 900px, use `LayerBand` at the start of each section.
- [x] **Step 5:** Run `npm test && npm run build && npm run test:e2e -- home --trace off`. Expected: passes.
- [x] **Step 6:** Commit: `feat: build home page layers`.

### Task 6: Project pages and résumé

**Files:** Create `app/projects/[slug]/page.tsx`, `app/not-found.tsx`, `tests/e2e/projects.spec.ts`, `scripts/check-resume.mjs`. Later add `public/NidhiRakesh_Resume.pdf`.

- [x] **Step 1:** Write the failing tests: each featured slug returns 200 with one `h1`; metrics and role come before the "How it works" heading; the Crypto Graph page contains "0.800", "0.632" and "test set"; the APKSentinel page contains "84 test apps" and "SentinelGraph"; the Quantum Volatility page contains "0.570", "1.196" and "0.518"; an unknown slug shows the not-found page with a link home; pages have the header, résumé link and switch.
- [x] **Step 2:** Run them. Expected: fail.
- [x] **Step 3:** Implement with `generateStaticParams` for featured projects and `dynamicParams = false`. Each page gets one SVG diagram: evidence graph for APKSentinel, two-qubit circuit for Quantum Volatility, time split for Crypto Graph, skill matching for Loom, lesson flow for Sahayi.
- [x] **Step 4:** Write `scripts/check-resume.mjs`. It extracts the PDF's text and exits 1 if the file is missing, contains a 10-digit phone number, or contains no readable text. Run it in the deploy workflow, not in `build`, so work can continue before the new PDF arrives.
- [x] **Step 5:** Run the build and tests. Expected: pass. `node scripts/check-resume.mjs` is expected to fail until Nidhi supplies the new PDF.
- [x] **Step 6:** Commit: `feat: add project pages`.

### Task 7: Quality checks

**Files:** Create `tests/e2e/quality.spec.ts`, `scripts/check-size.mjs`, `scripts/check-links.mjs`. Fix whatever they find.

- [x] **Step 1:** Write the checks. Run each on both sides, for home and all project pages.

```ts
// axe: no "serious" or "critical" violations
// widths 360, 768, 1280: document scrollWidth <= innerWidth
// width 640 with root font-size 200%: no sideways scroll; header controls do not overlap
// Tab reaches the résumé link, switch, all cake labels and project links, each with a visible outline
// every page has a unique title, a description and an og:image that exists in out/
```

- [x] **Step 2:** `check-size.mjs` adds the gzip size of scripts referenced by `out/index.html` and fails above 180 KB. `check-links.mjs` requests every external link and lists failures; it treats 403, 429 and 999 as "check by hand".
- [x] **Step 3:** Run everything and fix failures in the component that owns them.
- [x] **Step 4:** Run Lighthouse on mobile settings against the served `out/`. Expected: performance 90 or more, accessibility 95 or more.
- [x] **Step 5:** Take screenshots of both sides at 390px and 1280px and compare them with spec sections 3 to 6.
- [x] **Step 6:** Commit: `test: add accessibility, layout and size checks`.

### Task 8: Deployment and review

**Files:** Modify `.github/workflows/deploy.yml`. Create `README.md`.

- [x] **Step 1:** Update the workflow: Node 22; upload `out` instead of `dist`; add a daily schedule at `15 2 * * *`, after the profile data refresh; run typecheck, unit tests, build, size check and résumé check before upload. Deploys still run only from `main`.
- [x] **Step 2:** Write a short README: how to run it, how to add a project, award or certification, and where the figures come from.
- [x] **Step 3:** From a clean checkout run `npm ci && npm run typecheck && npm test && npm run build && npm run test:e2e -- --trace off`. Expected: all pass.
- [x] **Step 4:** Commit: `ci: deploy static next.js export` and push `cake-revamp`.
- [ ] **Step 5:** Nidhi reviews both sides and settles spec section 10. **Stop here.** Merging to `main` changes the live site and needs Nidhi's go-ahead.
