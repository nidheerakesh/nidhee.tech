/** The ripped edge of a page. A page and the white fibre along its edge are cut from the same points, so they always line up. */
const POINTS = 56;

/** How far each point strays from a straight line, from -1 to 1. The same seed always gives the same rip. */
export function rip(points: number, seed: number): number[] {
  let state = seed * 9301 + 49297;
  const random = () => (state = (state * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  return Array.from({ length: points }, (_, i) =>
    Math.sin(i * 0.31 + seed) * 0.42 + Math.sin(i * 0.93 + seed * 2) * 0.2 + (random() - 0.5) * 0.7);
}

const ROUGH = rip(POINTS + 1, 7);
const FRAY = rip(POINTS + 1, 3).map(Math.abs);

/** Where the edge is when `t` of the page has gone (0 to 1). `out` moves it into the part already torn off. */
export function edge(width: number, height: number, t: number, out = 0): [number, number][] {
  const rough = Math.min(26, width * 0.045);
  const lean = Math.min(width * 0.55, 460) * (0.75 + 0.5 * Math.sin(Math.PI * t));
  const spare = lean / 2 + rough * 1.4 + 70;
  const middle = width + spare - t * (width + spare * 2);
  return ROUGH.map((r, i) => {
    const down = i / POINTS;
    return [middle + (0.5 - down) * -lean + r * rough + out * (0.45 + FRAY[i]!), down * height];
  });
}

const list = (points: [number, number][]) => points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",");

/** The part of the page still there. */
export const kept = (width: number, height: number, t: number) => `polygon(0px 0px,${list(edge(width, height, t))},0px ${height}px)`;

/** A strip along the edge: the paper's white core, or the shadow it drops. */
export const strip = (width: number, height: number, t: number, from: number, to: number) =>
  `polygon(${list(edge(width, height, t, from))},${list(edge(width, height, t, to).reverse())})`;

/** As it tears, the page lifts away and turns a little. */
export const lift = (width: number, t: number) => `translate(${(-width * 0.05 * t).toFixed(1)}px, ${(-26 * t).toFixed(1)}px) rotate(${(-2.2 * t).toFixed(2)}deg)`;

/** How wide the fibre and its shadow are, and how strong the shadow is. */
export const FIBRE = 20;
export const SHADOW = 40;
