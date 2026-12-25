import type { Section } from "@/content/types";
import { frontEdge, icingPath, layerShapes, type CakeBox } from "@/lib/cake-geometry";

const BOX: CakeBox = { cx: 145, top: 104, height: 52, rx: 105, ry: 14 };
const ICING_TOP = 84;
const DRIPS = [24, 42, 20, 34, 50, 22, 38, 18];
const BERRIES = [[88, 76], [122, 70], [158, 71], [196, 75], [140, 57]] as const;
const DRUPES = [[0, -6], [-6, -2], [6, -2], [0, 0], [-4, 5], [4, 5], [0, 8]] as const;
const RIGHT = BOX.cx + BOX.rx;

// Fixed, uneven positions, so the crumb looks baked and never changes between builds.
const CRUMBS = [[18, 24], [41, 36], [63, 22], [80, 40], [104, 28], [121, 43], [143, 24], [160, 38], [182, 27], [196, 35]] as const;

/** The whole cake, drawn from the section list. Layers are painted bottom first so upper ones sit on top. */
export function Cake({ sections }: { sections: Section[] }) {
  const shapes = layerShapes(sections.map((s) => s.id), BOX);
  const bottom = BOX.top + shapes.length * BOX.height;
  const pipes = Array.from({ length: 13 }, (_, i) => BOX.cx - BOX.rx + 9 + i * 16);

  return (
    <svg className="cake" viewBox={`0 0 400 ${bottom + 58}`} role="group" aria-label="Cake cut open. Each layer links to a section.">
      <g aria-hidden="true">
        <ellipse className="plate-shade" cx={BOX.cx} cy={bottom + 24} rx={132} ry={19} />
        <ellipse className="plate" cx={BOX.cx} cy={bottom + 17} rx={132} ry={19} />

        {shapes.map((shape, i) => (
          <g key={shape.id} className="part" style={{ "--i": shapes.length - 1 - i } as React.CSSProperties}>
            <g className="layer" data-layer={shape.id}>
              <ellipse className="layer-top" cx={BOX.cx} cy={shape.y} rx={BOX.rx} ry={BOX.ry} />
              <path className={i % 2 ? "layer-b" : "layer-a"} d={shape.body} />
              {CRUMBS.map(([dx, dy], n) => {
                const x = BOX.cx - BOX.rx + ((dx + i * 23) % 200) + 4;
                return <circle key={n} className="crumb" cx={x} cy={(shape.y + dy + (n % 3) + frontEdge(BOX, x) * 0.6).toFixed(1)} r={1 + (n % 3) * 0.5} />;
              })}
              <path className="layer-cream" d={shape.cream} />
            </g>
          </g>
        )).reverse()}

        <g className="part" style={{ "--i": shapes.length } as React.CSSProperties}>
          <path className="icing" d={icingPath(BOX, ICING_TOP, DRIPS)} />
          <ellipse className="icing-top" cx={BOX.cx} cy={ICING_TOP} rx={BOX.rx} ry={BOX.ry} />
          <g className="on-sweet">
            {pipes.map((x) => <circle key={x} className="pipe" cx={x} cy={(ICING_TOP + frontEdge(BOX, x)).toFixed(1)} r={7} />)}
          </g>
          {BERRIES.map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              {DRUPES.map(([dx, dy]) => <circle key={`${dx}${dy}`} className="berry" cx={dx} cy={dy} r={4.6} />)}
              <circle className="shine" cx={-2} cy={-6} r={1.2} />
              <path className="leaf" d="M0-9c-3-5-8-5-10-3 3 3 7 4 10 3Zm0 0c3-5 8-5 10-3-3 3-7 4-10 3Z" />
            </g>
          ))}
        </g>

        <g className="on-dark dims">
          <path d={`M18 ${BOX.top}V${bottom}`} />
          {[...shapes.map((s) => s.y), bottom].map((y) => <path key={y} d={`M13 ${y}h10`} />)}
          <path d={`M${BOX.cx - BOX.rx} ${bottom + 48}H${RIGHT}M${BOX.cx - BOX.rx} ${bottom + 43}v10M${RIGHT} ${bottom + 43}v10`} />
        </g>
      </g>

      {shapes.map((shape, i) => {
        const section = sections[i]!;
        return (
          <a key={shape.id} className="cake-label" href={`#${shape.id}`} aria-label={section.label} data-layer={shape.id}>
            <rect x={RIGHT + 6} y={shape.labelY - 23} width={138} height={46} fill="transparent" />
            <path className="leader" d={`M${RIGHT - 8} ${shape.labelY}H${RIGHT + 30}`} />
            <circle className="leader-dot" cx={RIGHT - 8} cy={shape.labelY} r={3} />
            <text className="on-sweet" x={RIGHT + 38} y={shape.labelY + 5}>{section.label}</text>
            <text className="on-dark" x={RIGHT + 38} y={shape.labelY + 5}>{section.id}/</text>
          </a>
        );
      })}
    </svg>
  );
}

/** One layer as a full-width strip. Opens each section on phones, where the cake is not pinned. */
export function LayerBand({ index }: { index: number }) {
  const id = `band-${index}`;
  return (
    <svg className="band" width="100%" height="40" aria-hidden="true">
      <defs>
        <pattern id={id} width="28" height="40" patternUnits="userSpaceOnUse">
          <path className="layer-cream" d="M0 0h28v7c0 9-14 9-14 0 0 9-14 9-14 0Z" />
          <circle className="crumb" cx="7" cy="24" r="1.4" />
          <circle className="crumb" cx="20" cy="31" r="1" />
        </pattern>
      </defs>
      <rect className={index % 2 ? "layer-b" : "layer-a"} width="100%" height="40" />
      <rect fill={`url(#${id})`} width="100%" height="40" />
    </svg>
  );
}
