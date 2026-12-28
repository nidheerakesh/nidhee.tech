# nidhee.tech: the cake cross-section portfolio

> **Look replaced on 2026-12-28.** The 3D cake, the terminal and the dive are gone. The dark side (the default) is drawn in whitener on black paper, with an evidence graph on the cover and no cake. The light side is a cut-paper scrapbook with the cake on its cover. Changing sides rips one page off the other, and scrolling rips off the cover. The content, order, facts and accessibility rules below still hold; the visual sections do not.

Design spec, 25 December 2026. Status: waiting for Nidhi's approval. Nothing is built yet.

Lines marked **Decided** were chosen by Nidhi. Lines marked **Proposed** are the writer's call and can be changed.

## 1. Purpose

A portfolio that gets Nidhi Rakesh internship interviews. A recruiter should learn what she builds, see proof and reach her résumé within 30 seconds, then remember the site afterwards.

The page is one tall layer cake, cut open. Each layer is a section, labelled like an engineering drawing. The cake is the structure of the site, not decoration on top of it, which is how it stays serious.

**Goals**
- Present projects, GitHub activity, open source, hackathons, certifications, and who Nidhi is and wants to be.
- Show two sides of one person: a feminine, sweet side and a dark developer side.
- Show craft through motion that means something.

**Not in this project**
- A blog, a CMS, accounts, a contact form or a chatbot.
- Changes to the old `portfolio` repo.

**It has failed if**
- it reads as a bakery site or a children's page;
- a recruiter has to finish an animation before reading anything;
- the two sides state different facts;
- it claims something a linked repo contradicts.

## 2. Decisions

| Topic | Choice | By |
|---|---|---|
| Concept | Cake cross-section | Decided |
| Two sides | One switch changes the whole site | Decided |
| Audience | Internship recruiters first | Decided |
| Scope | Rebuild nidhee.tech, then restyle the GitHub README | Decided |
| Look | Chocolate cake with strawberry cream, realistic, turning between its two sides | Decided |
| Why a cake | It stands for Nidhi's hobby, baking | Decided |
| Build | Next.js, exported as static files | Proposed, no objection |
| First visit | Opens on the sweet side | Proposed |

### Approaches considered

1. **Next.js static export (chosen).** Matches Nidhi's usual stack: TypeScript, Tailwind, shadcn/ui. Gives each project its own page and keeps GitHub Pages hosting. Heavier than the site strictly needs, so section 9 sets limits.
2. **Astro.** Lightest pages, but a new framework to maintain, and the switch and cake need extra wiring.
3. **Keep the plain Vite site.** Smallest change, but content lives in HTML strings, which does not scale to project pages and two sides.

## 3. Page structure

```
 [name]        projects  open source  contact   [résumé] [switch]
 +---------------------------+--------------------------------+
 |  Nidhi Rakesh             |          , , ,                 |
 |  one-line statement       |       ~~~~~~~~~~~  icing       |
 |  [See my projects]        |       ===========-- projects   |
 |  [Résumé]                 |       ===========-- experience |
 |                           |       ===========-- open source|
 |                           |       ===========-- research   |
 |                           |       ===========-- awards     |
 |                           |       ===========-- about      |
 +---------------------------+--------------------------------+
 then: the camera flies into the cake and the page sinks through its layers,
       with a mini cake pinned on one side
```

Layers run top to bottom, in recruiter order. Each cake label links to its section.

1. **Projects.** Five featured, then a compact list.
2. **Experience.** Internship, programmes and club roles.
3. **Open source.** Merged work, then GitHub activity.
4. **Research.** How Nidhi models fraud and malware as graphs.
5. **Awards.** Hackathons, contests and certifications.
6. **About and contact.** Who she is, what she wants next, links.

**Project pages** live at `/projects/<slug>/` for the five featured projects. Each has: the problem, how it works with a diagram, results, limitations, Nidhi's role, stack and links. Order matters: result and role appear before the long explanation.

**Résumé** is one click away on every page and opens a PDF.

**Phones.** The full cake appears once, in the opening screen. After that, each section is a full-width layer, and nothing is pinned over the text.

## 4. The two sides

One set of content, two presentations. The switch may change type, colour, ornament, labels and short headings. It never changes a fact, number, link or the order of sections.

| | Sweet | Dark |
|---|---|---|
| Ground | Cream and blackberry pink | Near-black berry |
| Headline type | Bodoni Moda italic | IBM Plex Mono |
| Labels | "See my projects" | `ls projects/` |
| Project card | Patisserie menu entry | Terminal listing with stack and metrics |
| Ornament | Piped edge, doily corner, berries | Dimension lines, layer coordinates |
| Cake | Cream icing, berry layers | Dark chocolate icing, visible structure |

Rules:
- Cute lives in ornament and short labels. Project results, experience and limitations use plain wording on both sides.
- No emoji, hearts in body text, cartoon faces or handwriting fonts.
- Dark-side labels keep a plain accessible name, so a screen reader hears "See my projects" on both sides.
- The choice is stored in the browser and applied before first paint, so there is no flash of the wrong side.
- The switch is a real button that says which side it will show.

## 5. Visual system

**Colour.** Contrast was calculated for these pairs; all text pairs pass WCAG AA (4.5:1).

| Role | Sweet | Dark |
|---|---|---|
| Page ground | `#fbf3f5` | `#160d14` |
| Second surface | `#e6c4d3` | `#26121f` |
| Text | `#2f1026` | `#f5e6ee` |
| Secondary text | `#6b4a60` | `#b99aac` |
| Accent, links, main button | `#8c1f5c` | `#f08fc0` |
| Text on accent | `#ffffff` | `#160d14` |
| Cake layer A / B / cream | `#8f4a6d` / `#4e1a3d` / `#fffaf6` | `#4d2440` / `#8c1f5c` / `#dcb9ca` |
| Icing / icing top | `#f3dde4` / `#fff5f6` | `#26121f` / `#3a1c30` |

About 60% ground, 30% second surface, 10% accent. No glows or glass effects. Section backgrounds are rendered cake, with a veil of the layer's colour behind text so it keeps AA contrast.

**Type.** Bodoni Moda 600 italic for sweet headlines, only at 32px and above because its thin strokes disappear when small. IBM Plex Sans 400 and 600 for all reading text. IBM Plex Mono 400 and 600 for dark headlines, labels and data. Self-hosted. Body is at least 16px, with lines up to 62 characters.

**Shape.** Thin borders instead of shadows, 4px corners, 8px spacing grid.

**Cake.** A realistic cake, modelled and rendered ahead of time by `art/cake.py` and shipped as ordinary pictures, so the browser needs no 3D library. Labels come from the same section list that builds the page. The picture has six layers, so adding or removing a section means rendering it again.

## 6. Motion

| Moment | What happens | Length |
|---|---|---|
| Switching sides | The cake makes half a turn. As its back comes round, six servers push out of it one after another, one for each layer, and the page comes round with it into the other side | About 1.3s |
| Opening | The cake is already visible; it lifts slightly, then settles | About 1.2s, once |
| The doll | A small doll of Nidhi stands in front of the stand: a baker on the sweet side, a programmer on the dark side. She hops twice when the page opens, spins as the cake turns and comes round in the other outfit. She fades out with the labels when the dive starts. Decoration only, so screen readers skip her; still with reduced motion | About 1.4s hello, then with the twirl |
| Diving in | A knife cuts the cake, a slice comes out, and the camera goes in through the gap to the top layer, which becomes the page. Scrolling back closes it. On the dark side one server slides out instead, and the camera goes in through the bay to a circuit board | Follows scroll |
| Default side | The page opens on the dark side, and remembers a change | None |
| Plush toys and drawings | On the sweet side each layer has a plush toy, which squishes and talks when squeezed, and drawings piped in icing that draw themselves as they come into view. The toys line up on the plate at the end. Finished drawings and no squish with reduced motion | Follows scroll |
| Easter eggs | Typing `cake` (sweet) rains berries, typing `sudo bake` (dark) bakes a text cake, five pokes make the doll dizzy, and the console says hello | Up to 5s |
| Sinking | Each section is a full-width layer with cream dripping over it. Crumb and berries drift at different depths | Follows scroll |
| Mini cake | On wide screens a small cake follows along. A berry sinks through it and the current layer slides out | Follows scroll |
| Choosing a label | Page moves to the section and that layer slides out of the mini cake | Browser's smooth scroll |
| Hover and focus | Small line or border response | 0.15s |

Rules:
- All content is readable before and during any animation. Nothing waits for a scroll to appear.
- Normal scrolling is never hijacked.
- Only position, opacity and clip shape are animated.
- With reduced motion on, sides swap instantly and the cake is still: no dive and no drift.
- The turn uses the browser's View Transitions feature. Browsers without it swap instantly.
- A second press during a turn finishes the first one and then switches.

## 7. Content

### Opening statement
Proposed, to be replaced with Nidhi's own words:

> I build graph machine learning that catches fraud and malware, and I'm looking for ML or security engineering internships.

### Featured projects

**APKSentinel**, Android malware detection.
- Four static-analysis agents turn an app into an evidence graph; a graph attention network plus an ensemble labels it and shows which parts drove the verdict.
- Ensemble: 0.940 accuracy, 0.958 F1. State beside it: one split, 84 test apps, indicative only.
- Began as SentinelGraph at the CyberShield Hackathon 2026. `Cybershield`, `sentinelgraph` and `APKSentinel` are shown as **one** project with a history, not three.

**Loom**, a marketplace for women's self-help groups in Kerala.
- A graph matches skills to work and assembles teams across groups. Each match is explained in Malayalam from a fixed template and can be read aloud; no language model decides or writes the match.
- Winner, Girlathon 4.0. Live demo linked. Team project: credit teammates and state Nidhi's part.

**Crypto Graph**, illicit Bitcoin transactions.
- Compares GraphSAGE with an XGBoost baseline on 203,769 Elliptic transactions, training on earlier time steps and testing on later ones.
- Honest finding: **XGBoost wins**, 0.800 F1 against 0.632. State that the GraphSAGE epoch and threshold were selected on the test set, so its score is optimistic.
- The current site and résumé describe GraphSAGE embeddings being fed into XGBoost. The repo does not do that. The new site follows the repo.

**Quantum Volatility Forecaster**, Bitcoin risk modelling (`moneytosms/qcproj`, team of four).
- Nidhi reproduced a published one-qubit model, then built and tested two-qubit versions with weekly and monthly memory.
- Log loss 0.570 against 1.196 for the published model, on 657 unseen days with 20 seeds.
- State beside it: classical models still did better (0.518 on the same inputs), so there is no quantum advantage. Later versions improved further but were scored after the test period had been seen.

**Sahayi**, smartphone lessons for seniors in Malayalam and English.
- Offline-first web app with 97 lessons, 121 explained phone symbols and a simulated phone with 21 drills.
- Every deploy runs unit, browser and accessibility checks. Nidhi's own project.
- All 97 lessons are still marked as waiting for a native speaker's Malayalam review. State this on the page unless it has been done by launch.

Order: APKSentinel, Quantum Volatility Forecaster, Crypto Graph, Loom, Sahayi. This matches the résumé.

**Compact list**, with Nidhi's part stated for team projects:
- GitResume: turns public GitHub repos into a cited LaTeX résumé. Own project.
- Sva: turns a doctor's instructions into a checkable care plan, by voice, in three languages. Team project.
- Heimdall: approval and rollback control for AI agent releases. Team project.
- Koode: Malayalam companion app for young people with Down syndrome and autism. Prototype.
- FoundIt: campus lost and found. Team project.

AEON, UniBuddy and MoodCode are left out as earlier, smaller work. Check every live link before launch; remove dead ones.

### Experience
- Full Stack Development Intern, InLighnX Global, May to August 2025.
- Amazon ML Summer School 2026, selected.
- Codess.Cafe mentorship 2026, mentee.
- Operations Lead, Enigma (AI/ML club). Operations Lead, OpenVerse (open source club).
- B.Tech in Computer Science (AI and Data Science), IIIT Kottayam, 2024 to 2028.

### Open source
Lead with the 6 merged pull requests in five established quantum projects: Cirq, Deltakit, tqec, QuTiP and Amazon Braket Examples, each linked. Then the totals (30 merged across 8 repositories at the time of writing), naming Sva as the largest share at 21. Then GitHub activity and competitive programming figures, kept small.

### Awards
- Winner, Girlathon 4.0, GDG MACE, 2026.
- Finalist, India Runs on Voice Hackathon, Scaler x Wispr Flow, 2026.
- Finalist, AlgoUtsav, NIT Rourkela (competitive programming). Edition to be confirmed.
- Finalist, Bank of India FinShield Hackathon, IIT Hyderabad, 2025.
- Finalist, Beach Hack Season 7.
- Finalist, Shaastra CTF 2026, IIT Madras.
- ICPC India Preliminary 2026, 4 problems solved.
- **Certifications** have their own group, shown only once there is at least one entry with an issuer, date and link. None have been supplied yet.

### Contact
Email, GitHub, LinkedIn and Codolio. No phone number anywhere on the site, including inside the résumé PDF.

## 8. How it is built

- Next.js App Router with TypeScript in strict mode, Tailwind CSS, and shadcn/ui only where a component is needed. Static export to GitHub Pages; the `nidhee.tech` domain file is kept.
- Content lives in typed files, separate from components. Adding a project, award or certificate means editing data only.
- **Live figures** are read at build time from the JSON the profile README repo refreshes daily, and the site rebuilds daily after that. A saved copy is used if the fetch fails, so a failed fetch never breaks the site or shows zeros. Visitors' browsers call no outside APIs.
- Parts: content data; side switch; cake pictures; page sections; project page; figures loader. The cake knows only the section list, the active section and the side.
- With JavaScript off, the sweet side still shows all content and links.
- Commits and code carry only Nidhi's name. No AI tool is named or credited anywhere.

### GitHub README, second phase
Same palette, cake motif and section order, in light and dark versions. Keep the daily refresh scripts and their tests, and the pixel bunny. Animation is limited to SVG and GIF because GitHub strips scripts. This starts after the site is approved and live.

## 9. Done means

- From the opening screen, a visitor can reach the résumé in one click and a featured project in one.
- Both sides contain the same facts, links and section order, checked by an automated test.
- Works at 360px, 768px and 1280px with no sideways scrolling.
- Everything works by keyboard with visible focus; automated accessibility checks report no serious issues on either side.
- Mobile Lighthouse: performance 90 or more, accessibility 95 or more. Home page JavaScript under 180 KB compressed.
- Reduced motion, JavaScript off and failed figures fetch are each tested.
- No dead links, and page titles, descriptions and share images are set for every page.
- Nidhi has reviewed the site on both sides before it replaces the live one.

## 10. Needed before launch

None of these block building; the site leaves an item out until it is confirmed.

1. Nidhi's own opening statement.
2. A résumé PDF without a phone number, with the Crypto Graph description corrected.
3. Any certifications: name, issuer, date, link.
4. Year and project for Beach Hack; teammates to credit are settled (Loom: built by Nidhi, entered as a team of three; SentinelGraph: solo).
5. Whether GDG and TEDx roles are current.
6. Settled: the CyberShield entry (SentinelGraph, now APKSentinel) did not reach the finals, so nothing claims it.
7. Whether to list Smart India Hackathon entries, and their results.
