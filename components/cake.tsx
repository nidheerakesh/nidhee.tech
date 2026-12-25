import type { Section } from "@/content/types";
import { ENTRY, SHOTS } from "@/lib/dive";

// Where each layer meets its label, as a share of the picture. Six layers, top to bottom.
const EDGE = { x: 0.79, top: 0.294, step: 0.0886 };

const percent = (n: number) => `${(n * 100).toFixed(3)}%`;

/** The rendered cake, with a tighter picture inside each one so it stays sharp as the camera flies in. */
export function Cake({ sections }: { sections: Section[] }) {
  return (
    <div className="cake" role="group" aria-label="Layer cake. Each layer links to a section.">
      <div className="cake-shot" aria-hidden="true">
        {(["sweet", "dark"] as const).map((side) =>
          SHOTS.map(([name, zoom]) => (
            <img
              key={name + side}
              className={`on-${side}`}
              // The close-ups are only needed once someone scrolls, so the page script fetches them after loading.
              {...(zoom === 1
                ? { src: `/cake/cake-${side}.webp`, srcSet: `/cake/cake-${side}-small.webp 560w, /cake/cake-${side}.webp 1200w`, sizes: "(min-width: 900px) 30rem, 17rem" }
                : { "data-src": `/cake/${name}-${side}.webp` })}
              alt=""
              width={1200}
              height={1400}
              loading={side === "dark" ? "lazy" : "eager"}
              fetchPriority={zoom === 1 ? "high" : "low"}
              decoding="async"
              style={zoom === 1 ? undefined : { transform: `translate(${percent(ENTRY.x - 0.5)}, ${percent(ENTRY.y - 0.5)}) scale(${1 / zoom})` }}
            />
          )))}
        <canvas className="cake-turn" />
      </div>
      {sections.map((section, i) => (
        <a key={section.id} className="cake-label" href={`#${section.id}`} aria-label={section.label} style={{ left: percent(EDGE.x), top: percent(EDGE.top + i * EDGE.step) }}>
          <span className="on-sweet">{section.label}</span>
          <span className="on-dark">{section.id}/</span>
        </a>
      ))}
    </div>
  );
}
