/**
 * Every picture is drawn once and shown two ways. On the light side each shape is a piece of cut paper;
 * on the dark side the same outline is drawn in whitener on a black sheet. globals.css does the difference.
 */
type Shape = readonly [kind: string, d: string];

const round = (n: number) => Math.round(n * 10) / 10;
/** An ellipse, very slightly lopsided, like scissors would leave it. */
const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${round(x - rx)} ${round(y + ry * 0.06)}C${round(x - rx * 0.98)} ${round(y - ry * 0.6)} ${round(x - rx * 0.5)} ${round(y - ry * 1.02)} ${round(x + rx * 0.05)} ${round(y - ry)}S${round(x + rx * 1.02)} ${round(y - ry * 0.5)} ${round(x + rx)} ${round(y + ry * 0.04)}S${round(x + rx * 0.52)} ${round(y + ry * 1.01)} ${round(x - rx * 0.04)} ${round(y + ry)}S${round(x - rx * 1.02)} ${round(y + ry * 0.55)} ${round(x - rx)} ${round(y + ry * 0.06)}Z`;
/** A ring of small bumps: curls, wool, petals. */
const bumps = (x: number, y: number, rx: number, ry: number, n: number, from = 0, to = 1) => {
  const at = (i: number) => {
    const a = Math.PI * 2 * (from + ((to - from) * i) / n);
    return [round(x + Math.cos(a) * rx), round(y + Math.sin(a) * ry)] as const;
  };
  const [x0, y0] = at(0), [x1, y1] = at(1);
  const r = round(Math.hypot(x1 - x0, y1 - y0) * 0.56);
  return `M${x0} ${y0}${Array.from({ length: n }, (_, i) => `A${r} ${r} 0 0 1 ${at(i + 1).join(" ")}`).join("")}Z`;
};
const berry = (x: number, y: number, kind: string): Shape[] => [
  [`cut ${kind}`, `M${x - 27} ${y - 14}c4-15 48-16 54 1 3 21-12 42-28 45-14-3-29-24-26-46Z`],
  ["pen", `M${x - 12} ${y - 2}l1 5M${x + 6} ${y - 4}l1 5M${x - 3} ${y + 11}l1 5M${x + 13} ${y + 9}l-1 5`],
  ["cut leaf", `M${x - 21} ${y - 16}l11-9 3-14 10 11 15-3-5 13 6 6-19-3Z`],
];
/** A quick back-and-forth scribble that shades a shape on the black sheet. */
const scribble = (x: number, y: number, w: number, h: number, n: number) =>
  `M${x} ${y + h}${Array.from({ length: n }, (_, i) => `L${round(x + ((i + 0.6) * w) / n)} ${round(y + (i % 3) * 2)}L${round(x + ((i + 1) * w) / n)} ${round(y + h - (i % 2) * 3)}`).join("")}`;

/** Shapes that belong to one side only. */
const only = (side: "sweet" | "dark", shapes: Shape[]) => shapes.map(([kind, d]): Shape => [`${kind} ${side}`, d]);
/** The dark cover: an evidence graph, with one node for each page of the book. Same box as the cake, so they swap places. */
export const NODES = [[150, 50], [400, 168], [140, 250], [430, 345], [280, 455], [450, 570]] as const;
const link = (a: number, b: number, bend: number) => {
  const [x1, y1] = NODES[a]!, [x2, y2] = NODES[b]!;
  return `M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2 - bend} ${x2} ${y2}`;
};

const TOP = 236, STEP = 61;
const layers = Array.from({ length: 6 }, (_, i): Shape[] => {
  const y = TOP + i * STEP, a = [4, -5, 6, -3, 5, -6][i]!, b = [-6, 5, -3, 6, -5, 3][i]!;
  return [
    [`cut ${i % 2 ? "choc" : "biscuit"}`, `M${112 + a} ${y + 2}L${300 + b} ${y - 2}L${470 + b} ${y + 3}L${473 + a} ${y + 51}L${290 + a} ${y + 54}L${110 + b} ${y + 50}Z`],
    ["shade", i % 2 ? scribble(124, y + 11, 336, 30, 22) : `M${150} ${y + 20}l5 3M${214} ${y + 34}l6-2M${268} ${y + 17}l5 4M${330} ${y + 33}l6 1M${392} ${y + 19}l5 3M${436} ${y + 35}l5-3`],
    ["cut cream solid", `M${106 + b} ${y + 48}q30-5 62 0t64-1 62 2 64-2 62 1 58 0l1 12q-30 5-60 1t-62 1-64-1-62 1-64-1-60 0Z`],
  ];
}).flat();

const ART: Record<string, { box: readonly [number, number]; shapes: readonly Shape[] }> = {
  cake: {
    box: [600, 700],
    shapes: [
      ["cut mint", "M236 616l126-3 8 34 52 33-6 13-232 2-5-15 50-31Z"],
      ["cut mint", "M44 603q250 17 508-5l7 20q-256 27-522 5Z"],
      ["pen", "M70 616q232 13 462-5"],
      ...layers,
      ["cut pink solid", "M97 205Q110 186 300 187T486 203Q498 226 484 262Q476 296 458 270Q446 246 430 262Q424 330 402 318Q386 306 384 262Q366 250 350 268Q342 298 322 290Q308 280 306 262Q286 246 270 264Q264 352 238 340Q222 326 222 266Q204 250 190 266Q180 304 158 292Q146 282 146 258Q126 262 112 264Q92 244 97 205Z"],
      ["shine", "M122 208q60-12 150-9M118 220l1 14"],
      ...only("sweet", [...berry(150, 158, "rose"), ...berry(226, 150, "plum"), ...berry(302, 156, "rose"), ...berry(378, 149, "plum"), ...berry(446, 159, "rose")]),
      ["cut butter", "M288 48l24-2 3 62-24 1Z"],
      ["pen", "M289 64l23-7M291 82l22-7M292 98l22-7"],
      ["cut hot", "M301 42c-15-11-9-23 2-38 9 14 15 26-2 38Z"],
    ],
  },
  evidence: {
    box: [600, 700],
    shapes: [
      ["pen", link(0, 1, 9)], ["pen", link(0, 2, -7)], ["pen", link(1, 2, 8)], ["pen", link(1, 3, 10)], ["pen", link(2, 4, -9)], ["pen", link(3, 4, 7)], ["pen", link(3, 5, 10)], ["pen", link(4, 5, -8)],
      ["pen hotline", "M400 168Q452 122 512 52M150 50Q330 20 512 52"],
      ["shade", "M400 168L300 62M430 345L548 292M450 570L560 640M280 455L236 556"],
      ...[[300, 62], [548, 292], [560, 640], [236, 556]].map(([x, y]): Shape => ["cut", oval(x!, y!, 11)]),
      ...NODES.map(([x, y], i): Shape => [i % 2 ? "cut" : "cut solid", oval(x, y, 23, 22)]),
      ...NODES.filter((_, i) => i % 2).map(([x, y]): Shape => ["cut solid", oval(x, y, 8)]),
      ["pen lens", oval(516, 54, 62, 60)], ["pen lens", "M558 99L590 134M562 95L596 129"],
      ["cut hot", oval(514, 58, 19, 23)], ["pen hotline", "M514 40v38M496 50l-13-8M494 60h-15M497 70l-12 9M532 50l13-8M534 60h15M531 70l12 9M507 36l-7-11M521 36l7-11"],
    ],
  },
  doll: {
    box: [240, 420],
    shapes: [
      ["cut hair", bumps(120, 118, 84, 98, 17)],
      ["cut skin", "M92 318l22 1-3 66-17-1ZM128 319l22-1-3 67-17 1Z"],
      ["cut rose sweet", "M84 380q18-7 29 2l1 15-37 1q-3-12 7-18ZM128 382q12-8 29-2 10 7 7 18l-37-1Z"],
      ["cut hot dark", "M84 372q14-6 29 0l1 25-37 1q-4-18 7-26ZM128 372q14-6 29 0 11 8 7 26l-37-1Z"],
      ["cut skin", "M80 218q-34 24-36 66l15 5q8-31 33-46ZM162 218q33 24 34 65l-15 6q-8-31-32-46Z"],
      ["cut pink sweet", "M88 208q32-12 66 0l12 44 26 74q-72 20-146 1l28-75Z"],
      ["cut ink dark", "M82 206q38-12 78 0l10 60-4 26q-46 9-92 0l-3-28Z"],
      ["cut hot dark", "M76 288q46 11 90 0l13 36q-58 15-117 1Z"],
      ["cut cream sweet solid", "M98 236l46-1 17 78q-41 13-80 1Z"],
      ["pen sweet", "M106 284q14 9 29-1l-2 20q-12 5-25 0Z"],
      ["cut skin", oval(120, 128, 57, 55)],
      ["cut hair solid-soft", "M62 128Q58 66 120 62T179 128Q170 98 138 90 112 116 76 104 66 114 62 128Z"],
      ["cut hair", bumps(56, 176, 19, 34, 9)], ["cut hair", bumps(185, 176, 19, 34, 9)],
      ["cut rose sweet solid", "M66 92Q82 48 121 48T176 92l-9 6Q152 64 120 64T76 98Z"],
      ["cut rose sweet", "M152 50q-15-20-25-9-6 11 7 19-8 13 3 18 12 0 15-14 13 10 21 1 5-12-9-16 6-14-4-17-8 3-8 18Z"],
      ["cut hot dark", "M62 128Q50 50 120 46T179 128l-9-2Q176 60 120 58T71 126Z"],
      ["cut hot dark", "M50 110q14-8 21 0l3 38q-10 9-21 2-11-20-3-40ZM170 110q9-8 20 0 9 20-2 40-11 7-20-2Z"],
      ["eye", oval(99, 132, 5.5, 7.5)], ["eye", oval(143, 132, 5.5, 7.5)],
      ["pen", "M88 120q8-8 18-3M135 117q10-5 18 3M107 152q14 14 28-1"],
      ["blush", oval(84, 148, 9, 6)], ["blush", oval(157, 148, 9, 6)],
      ["pen sweet", "M190 292L208 246M208 246q-15-16-3-34 9-8 17 0 9 21-14 34ZM209 244q3-16 5-34"],
      ["cut grey dark", "M66 250l108-1 6 60-120 1Z"],
      ["pen dark", "M84 266l22 0M84 278l42 0M84 290l30 0M118 266l30 0"],
      ["cut skin", oval(54, 288, 11)], ["cut skin", oval(187, 288, 11)],
    ],
  },
  bear: {
    box: [200, 230],
    shapes: [
      ["cut biscuit", oval(55, 42, 25)], ["cut biscuit", oval(145, 42, 25)], ["cut cream", oval(55, 43, 12)], ["cut cream", oval(145, 43, 12)],
      ["cut biscuit", oval(100, 172, 52, 48)], ["cut biscuit", oval(46, 162, 18, 27)], ["cut biscuit", oval(154, 162, 18, 27)],
      ["cut biscuit", oval(64, 212, 24, 15)], ["cut biscuit", oval(136, 212, 24, 15)],
      ["cut cream", oval(100, 180, 28, 26)], ["shade", scribble(78, 168, 44, 24, 6)],
      ["cut biscuit", oval(100, 82, 62, 54)], ["cut cream", oval(100, 102, 27, 20)],
      ["eye", oval(74, 80, 6)], ["eye", oval(126, 80, 6)], ["eye", oval(100, 94, 8, 5)], ["pen", "M100 99v7M88 108q6 7 12 0 6 7 12 0"],
      ["cut hot", "M98 136Q74 120 71 132t4 22q12 5 24-9 12 14 26 8 7-11 3-22t-28 5Z"], ["cut hot", oval(99, 141, 7)],
    ],
  },
  bunny: {
    box: [200, 230],
    shapes: [
      ["cut white", "M70 74Q48 8 68 4T94 66ZM118 68Q118 14 146 14T174 54Q172 70 158 58T134 78Z"],
      ["cut pink", "M73 60Q62 20 70 17T86 58Z"],
      ["cut white", oval(100, 176, 46, 44)], ["cut white", oval(66, 214, 24, 13)], ["cut white", oval(134, 214, 24, 13)],
      ["cut white", oval(100, 104, 56, 48)],
      ["eye", oval(78, 102, 5.5)], ["eye", oval(122, 102, 5.5)], ["blush", oval(62, 116, 9, 6)], ["blush", oval(138, 116, 9, 6)],
      ["pen", "M95 112h10l-5 5ZM100 117v5M90 124q5 6 10 0 5 6 10 0"],
      ["cut hot solid", "M100 206C68 186 66 162 82 158q12-2 18 11 8-14 20-10c15 5 10 29-20 47Z"],
      ["cut white", oval(66, 178, 13, 17)], ["cut white", oval(134, 178, 13, 17)],
    ],
  },
  octopus: {
    box: [220, 210],
    shapes: [
      ["cut lilac", "M62 118Q20 126 16 156t22 25q14-4 7-17-10-6-8-14 20-16 32 2-20 24-10 44t30 4q3-14-10-20 2-18 18-24 2 26 12 40t30-2-2-40q16 10 18 24-14 8-9 20 22 14 30-6t-10-40q12-16 32-2 2 8-8 14-6 14 8 17 26 2 22-25t-46-38Z"],
      ["cut lilac", oval(110, 82, 62, 66)],
      ["pen", "M34 148l7 6M56 168l8 3M100 172l9 1M150 168l7-4M180 154l7-6"],
      ["eye", oval(88, 88, 6, 7)], ["eye", oval(134, 88, 6, 7)], ["blush", oval(72, 104, 9, 6)], ["blush", oval(150, 104, 9, 6)], ["pen", "M100 103q10 11 21 0"],
      ["cut hot", "M146 30q-18-20-25-9t4 22q10 4 22-7 12 13 23 7 8-11 1-21t-25 8Z"], ["cut hot", oval(147, 34, 6)],
      ["shine", "M66 58q8-20 28-27"],
    ],
  },
  cat: {
    box: [200, 230],
    shapes: [
      ["cut ink", "M140 196q38 6 36-30-4-22 10-20 14 4 8 34-6 40-50 36Z"],
      ["cut ink", oval(100, 178, 46, 44)], ["cut ink", oval(68, 214, 23, 13)], ["cut ink", oval(132, 214, 23, 13)], ["cut cream", oval(68, 216, 10, 7)], ["cut cream", oval(132, 216, 10, 7)],
      ["cut ink", "M44 78L42 18 80 42Q100 36 122 42L158 16 157 80Q166 138 100 140T44 78Z"],
      ["cut pink", "M53 50l0-16 13 9ZM147 50l0-16-12 9Z"],
      ["cut cream", oval(100, 116, 20, 14)],
      ["cut butter", oval(74, 86, 13)], ["cut butter", oval(127, 86, 13)], ["slit", oval(75, 86, 3.5, 9)], ["slit", oval(127, 86, 3.5, 9)],
      ["glass", oval(74, 86, 21)], ["glass", oval(127, 86, 21)], ["glass", "M95 84q6-6 11 0M53 82l-10-4M148 82l9-4"],
      ["slit", "M95 109h10l-5 5Z"], ["ink", "M100 114v4M91 120q4 5 9 0 5 5 9 0"], ["pen", "M56 112l-24-6M56 120l-22 5M144 112l24-6M144 120l22 5"],
    ],
  },
  star: {
    box: [210, 205],
    shapes: [
      ["cut butter", "M104 6Q112 6 116 18L133 66 186 70Q206 73 192 86L150 118 165 172Q168 192 150 183L104 154 60 184Q41 193 45 172L60 119 17 88Q2 74 21 70L74 66 92 17Q96 6 104 6Z"],
      ["stitch", "M104 26l19 52 54 4-41 31 14 52-46-29-45 29 15-52-41-31 53-4Z"],
      ["eye", oval(84, 96, 6)], ["eye", oval(126, 96, 6)], ["blush", oval(70, 110, 9, 6)], ["blush", oval(140, 110, 9, 6)], ["pen", "M94 110q11 11 22 0"],
    ],
  },
  strawberry: {
    box: [200, 220],
    shapes: [
      ["cut rose", "M70 184q-24 0-22 20 20 12 38 2l2-22ZM114 184l2 22q20 10 38-2 0-20-22-20ZM32 112Q8 108 8 126t30 18ZM168 112q24-4 24 14t-30 18Z"],
      ["cut rose", "M100 196Q30 160 28 92q2-46 72-46t72 46q-2 68-72 104Z"],
      ["seed", "M62 86l2 6M100 80l0 6M138 86l-2 6M50 116l3 6M150 116l-3 6M76 156l3 6M124 156l-3 6M100 172l0 6"],
      ["cut leaf", "M98 44Q90 22 102 10l9 4q-6 14-2 28 34-10 46 16-14 10-32 4-4 20-22 24-14-8-18-24-18 8-34-2 10-24 49-16Z"],
      ["eye", oval(80, 114, 6)], ["eye", oval(122, 114, 6)], ["blush", oval(66, 128, 9, 6)], ["blush", oval(136, 128, 9, 6)], ["pen", "M90 128q11 11 22 0"],
    ],
  },
  duck: {
    box: [220, 200],
    shapes: [
      ["cut butter", "M30 128Q14 116 18 98q16 14 46 16 30 0 40-10 60-14 92 14 12 14 2 34-14 36-78 36T34 164q-8-18-4-36Z"],
      ["cut butter", oval(126, 66, 48, 46)],
      ["cut hot", "M166 62q22-6 40 4 2 8-14 12-14 4-28 2Z"], ["pen", "M168 70l32-1"],
      ["eye", oval(140, 56, 6.5, 7.5)], ["blush", oval(124, 78, 10, 6)],
      ["cut butter", "M62 134q28-16 62 0 6 26-24 30-34 2-38-30Z"], ["pen", "M76 142q12 12 26 8M112 18q-2-14 8-14M122 18q2-12 10-9"],
    ],
  },
  berry: { box: [70, 90], shapes: berry(35, 46, "rose") },
  plum: { box: [70, 90], shapes: berry(35, 46, "plum") },
};
export type ArtName = "cake" | "evidence" | "doll" | "bear" | "bunny" | "octopus" | "cat" | "star" | "strawberry" | "duck" | "berry" | "plum";

const Shapes = ({ of }: { of: readonly Shape[] }) => of.map(([kind, d], i) => <path key={i} className={kind} d={d} pathLength={1} style={{ "--n": i } as React.CSSProperties} />);

/** `rim` leaves a white border around the picture, like a cut-out sticker. */
export function Art({ name, rim = false, className = "" }: { name: ArtName; rim?: boolean; className?: string }) {
  const { box: [w, h], shapes } = ART[name]!;
  return (
    <svg className={`art art-${name} ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {rim && <g className="rim"><Shapes of={shapes.filter(([kind]) => kind.startsWith("cut"))} /></g>}
      <Shapes of={shapes} />
    </svg>
  );
}

/** Where each layer of the cake meets its label, as a share of the picture. */
export const LAYER = { x: 474 / 600, top: (TOP + 26) / 700, step: STEP / 700 };
