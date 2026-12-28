// Draws the paper textures in public/paper: torn edges, black-paper grain and whitener outlines. Run with: node scripts/paper.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const noise = (seed) => {
  let state = seed * 9301 + 49297;
  return () => (state = (state * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
};
const save = (name, w, h, body) => writeFileSync(`public/paper/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>\n`);
mkdirSync("public/paper", { recursive: true });

// A sheet's torn top edge, and the white fibre that shows just above it. The two ends meet, so it repeats.
for (const seed of [1, 2, 3]) {
  const wide = 1200, n = 150, random = noise(seed);
  const wave = (i) => Math.sin((i / n) * Math.PI * 2 * 3 + seed) * 6 + Math.sin((i / n) * Math.PI * 2 * 11 + seed * 3) * 3;
  const core = Array.from({ length: n }, (_, i) => 16 + wave(i) + (random() - 0.5) * 7);
  const fray = Array.from({ length: n }, () => 3 + random() * 8);
  const shape = (y) => `<path d="M0 44L${Array.from({ length: n + 1 }, (_, i) => `${(i * wide) / n} ${y(i % n).toFixed(1)}`).join("L")}L${wide} 44Z"/>`;
  save(`fibre-${seed}`, wide, 44, shape((i) => core[i]));
  save(`torn-${seed}`, wide, 44, shape((i) => core[i] + fray[i]));
}

// Flecks and pressed fibres in black paper.
{
  const random = noise(9);
  const at = (size) => (random() * size).toFixed(1);
  const flecks = Array.from({ length: 170 }, () => `<circle cx="${at(320)}" cy="${at(320)}" r="${(0.3 + random() * 0.6).toFixed(2)}" fill="#fff" opacity="${(0.04 + random() * 0.12).toFixed(2)}"/>`).join("");
  const hairs = Array.from({ length: 34 }, () => `<path d="M${at(320)} ${at(320)}q${at(8)} ${at(6)} ${at(14)} ${at(10)}" stroke="#fff" stroke-width=".6" opacity=".06" fill="none"/>`).join("");
  save("grain", 320, 320, flecks + hairs);
}

// A box drawn freehand: each side wanders and the corners overshoot, as they do with a brush pen.
const box = (seed, colour, width) => {
  const random = noise(seed), j = (n) => ((random() - 0.5) * n).toFixed(1);
  const side = (x1, y1, x2, y2) => {
    const along = (t, off) => (x1 === x2 ? `${(x1 + Number(off)).toFixed(1)} ${(y1 + (y2 - y1) * t).toFixed(1)}` : `${(x1 + (x2 - x1) * t).toFixed(1)} ${(y1 + Number(off)).toFixed(1)}`);
    return `<path d="M${along(-0.02, j(3))}C${along(0.3, j(7))} ${along(0.6, j(7))} ${along(1.015, j(3))}" stroke-width="${(width + random() * width * 0.35).toFixed(1)}"/>`;
  };
  return `<g fill="none" stroke="${colour}" stroke-linecap="round">${side(10, 10, 290, 10)}${side(290, 10, 290, 190)}${side(290, 190, 10, 190)}${side(10, 190, 10, 10)}</g>`;
};
save("box-white", 300, 200, box(5, "#f6f3ec", 3.4));
save("box-thin", 300, 200, box(8, "#a5a29c", 2.4));
save("box-pink", 300, 200, box(11, "#ff9ccb", 4));

// A dab of whitener, stretched behind a word or a button.
save("dab", 300, 80, `<path fill="#f6f3ec" d="M7 20C28 6 92 9 150 7S262 2 288 12c10 7 6 17 9 27s0 24-14 30c-32 9-92 4-140 7S42 80 17 71C2 66 8 52 4 41S-1 27 7 20Z"/>`);

// A spill: drops of different sizes, one of them running down the page.
{
  const random = noise(21);
  const blob = (x, y, r) => {
    const n = 9, points = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, far = r * (0.82 + random() * 0.36);
      return [x + Math.cos(a) * far, y + Math.sin(a) * far * 0.92];
    });
    const mid = (i) => points[i % n].map((v, k) => ((v + points[(i + 1) % n][k]) / 2).toFixed(1)).join(" ");
    return `M${mid(0)}${points.map((_, i) => `Q${points[(i + 1) % n].map((v) => v.toFixed(1)).join(" ")} ${mid(i + 1)}`).join("")}Z`;
  };
  const drops = [[96, 64, 34], [152, 44, 13], [178, 78, 7], [48, 102, 9], [30, 58, 5], [140, 104, 6], [70, 20, 4], [198, 52, 3.5], [120, 128, 4]];
  save("spill", 220, 190, `<path fill="#f6f3ec" d="${drops.map((d) => blob(...d)).join("")}M84 88q6 40 2 66-1 12 6 12t6-12q-3-30 4-66Z"/><path d="M78 50q10-12 26-10M74 62l1 5" fill="none" stroke="#17171a" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>`);
}
