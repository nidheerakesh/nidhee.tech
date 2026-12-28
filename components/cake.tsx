import type { Section } from "@/content/types";
import { Doodles } from "./doodles";
import { ENTRY, SHOTS } from "@/lib/dive";

// Where each layer, and the machine it turns into, meets its label, as a share of the picture. Six of each, top to bottom.
const EDGE = { sweet: { x: 0.79, top: 0.294, step: 0.0886 }, dark: { x: 0.85, top: 0.3167, step: 0.0963 } };

const percent = (n: number) => `${(n * 100).toFixed(3)}%`;

/** Both places for one label. The stylesheet picks the one for the current side. */
const spots = (i: number) =>
  Object.fromEntries(Object.entries(EDGE).flatMap(([side, { x, top, step }]) => [[`--${side}-x`, percent(x)], [`--${side}-y`, percent(top + i * step)]])) as React.CSSProperties;

/** The rendered cake, with a tighter picture inside each one so it stays sharp as the camera flies in. */
export function Cake({ sections }: { sections: Section[] }) {
  return (
    <div className="cake" role="group" aria-label="A layer cake that turns into a stack of servers. Each layer links to a section.">
      <div className="cake-shot" aria-hidden="true">
        {(["sweet", "dark"] as const).map((side) =>
          SHOTS.map(([name, zoom]) => (
            <img
              key={name + side}
              className={`on-${side}`}
              // The close-ups are only needed once someone scrolls, so the page script fetches them after loading.
              {...(zoom === 1
                ? { src: `/cake/cake-${side}.webp`, srcSet: `/cake/cake-${side}-small.webp 820w, /cake/cake-${side}.webp 1440w`, sizes: "(min-width: 900px) 30rem, 17rem" }
                : { "data-src": `/cake/${name}-${side}.webp` })}
              alt=""
              width={1200}
              height={1400}
              loading={side === "sweet" ? "lazy" : "eager"}
              fetchPriority={zoom === 1 ? "high" : "low"}
              decoding="async"
              style={zoom === 1 ? undefined : { transform: `translate(${percent(ENTRY.x - 0.5)}, ${percent(ENTRY.y - 0.5)}) scale(${1 / zoom})` }}
            />
          )))}
        <Doodles className="cake-doodles" items={[["heart", -13, 16, 3.5, -16, "pink"], ["star", -4, 1, 2.75, 10, "butter"], ["sparkle", 91, 4, 3.25, 0, "lilac"], ["whisk", -17, 38, 3.75, 6, "mint"]]} />
        <img className="buddy on-sweet" src="/cake/plush-bunny.webp" alt="" width={520} height={520} loading="lazy" decoding="async" />
        <canvas className="cake-turn" />
        <div className="doll">
          <img className="on-sweet" src="/cake/doll-baker.webp" alt="" width={390} height={660} loading="lazy" decoding="async" />
          <img className="on-dark" src="/cake/doll-programmer.webp" alt="" width={390} height={660} decoding="async" />
        </div>
      </div>
      {sections.map((section, i) => (
        <a key={section.id} className="cake-label" href={`#${section.id}`} aria-label={section.label} style={spots(i)}>
          <span className="on-sweet">{section.label}</span>
          <span className="on-dark">{section.id}/</span>
        </a>
      ))}
    </div>
  );
}
