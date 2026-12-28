# nidhee.tech

My portfolio, as a book with two sides. The dark side is drawn in whitener on black paper; the light side is a cut-paper scrapbook. The switch rips one off to show the other, and scrolling rips off the cover. It opens on the dark side. Both sides share the same facts.

Built with Next.js, TypeScript and Tailwind CSS, exported as static files to GitHub Pages.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

To see the exact files that get deployed, run `npm run build`, then `npm run preview`.

## Change the content

Everything on the page comes from `content/`.

| To change | Edit |
|---|---|
| Opening line, about, skills, links | `content/profile.ts` |
| Projects | `content/projects.ts` |
| Experience | `content/experience.ts` |
| Pull requests | `content/open-source.ts` |
| Awards and certifications | `content/awards.ts` |
| Section order | `content/sections.ts`, then match it in `app/page.tsx` |
| Résumé | Replace `public/NidhiRakesh_Resume.pdf` |

- **Projects:** `featured: true` gives a project its own page. Add its diagram to `components/diagrams.tsx` and its slug to the test in `tests/unit/content.test.ts`.
- **Certifications:** the group appears once the list has an entry. Update the test that expects it to be empty.

## Figures

GitHub, LeetCode, Codeforces and CodeChef figures are read at build time from the data files in [nidheerakesh/nidheerakesh](https://github.com/nidheerakesh/nidheerakesh). If any are missing or malformed, the build uses `content/figures.snapshot.json` instead. The site rebuilds daily to keep them current. GitHub pauses scheduled runs after 60 days without a commit here; turn them back on from the Actions tab.

## Checks

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e
node scripts/check-size.mjs
node scripts/check-resume.mjs
node scripts/check-links.mjs
```

The browser tests need Chromium once: `npx playwright install chromium`.

Pushing to `main` deploys the site. The deploy stops if the résumé is missing or has a phone number in it.

## The drawings

Everything is drawn in code; there are no image files to edit apart from the paper textures.

- **Pictures** (cake, laptop, doll, toys): `components/art.tsx`. Each is drawn once. `app/globals.css` cuts it from paper on one side and outlines it in whitener on the other.
- **Small doodles:** `components/doodles.tsx`. `content/keepers.ts` says which toy and doodles sit on which page, and what the toy says.
- **The rip:** `lib/tear.ts` works out the edge. `components/side-switch.tsx` uses it to change sides and `components/rip.tsx` to take the cover off.
- **Paper textures:** `public/paper`, made by `node scripts/paper.mjs`.

With reduced motion turned on, nothing rips or moves.

There are a few easter eggs in `components/easter-eggs.tsx`. Nothing on the page depends on them.
