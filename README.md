# nidhee.tech

My portfolio: a cake cut open, where each layer is a section. One switch flips it between a sweet side and a dark developer side. It opens on the dark side. Both sides share the same facts.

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

## The cake

The cake is a 3D model rendered into pictures, so visitors download no 3D code. To change its colours, layers or toppings, edit `art/cake.py`, then:

```bash
pip install bpy==5.3.1 numpy pillow
python art/cake.py cake sweet renders/cake-sweet.png
python art/export.py renders public/cake
```

The two moving shots, `turn` and `slice`, write a folder of pictures, which `art/export.py` packs into one `.reel` file each. The page plays them on a canvas from `lib/reel.ts`: `turn` when the side changes, `slice` as you scroll. Phones get smaller packs. Slow connections, and browsers asked to save data, get the plain zoom instead.

`art/doll.py` makes the two dolls (`baker` and `programmer`) that stand beside the cake; save them as `doll-baker.png` and `doll-programmer.png` for `art/export.py`. It also needs `scikit-image`. `art/plush.py` makes the six plush toys on the sweet side the same way; save them as `plush-bear.png` and so on. The drawings are plain SVG in `components/doodles.tsx`, and `content/keepers.ts` says who sits in which layer and what they say.

There are a few easter eggs in `components/easter-eggs.tsx`. Nothing on the page depends on them.

`art/cake.py` lists every shot. Add a number such as `0.25` at the end for a quick draft. The dark side is a stack of servers, built in the same file by `build_servers`. If the drips move, it prints a new `ENTRY` to copy into `lib/dive.ts`.
