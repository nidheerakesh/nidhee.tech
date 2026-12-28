import type { Section } from "@/content/types";

const FRUIT = [["raspberry", 74, 14, 6.5, 0.1], ["blackberry", 80, 52, 9, 0.24], ["raspberry", 72, 82, 7.5, 0.14]] as const;

/** Berries on the sweet side, keycaps on the dark one, floating past at different depths. Kept to the side so they never sit under text. */
export function Fruit({ seed }: { seed: number }) {
  return (
    <div className="fruit" aria-hidden="true">
      {FRUIT.map(([kind, x, y, size, rate], i) => {
        const top = (y + seed * 7) % 88;
        // On the sweet side the plush toy has the top of the layer to itself.
        const pictures = top < 35 ? [["on-dark", "keycap"]] : [["on-sweet", kind], ["on-dark", "keycap"]];
        return (
        <div key={x} data-drift={rate} style={{ left: `${x + ((seed * 5 + i * 3) % 7)}%`, top: `${top}%`, width: `${size}rem` }}>
          {pictures.map(([side, picture]) => (
            <img key={side} className={side} src={`/cake/${picture}.webp`} alt="" width={420} height={420} loading="lazy" decoding="async" style={{ rotate: `${(seed * 47 + i * 70) % 60 - 30}deg` }} />
          ))}
        </div>
        );
      })}
    </div>
  );
}

/** A mini cake, or stack, that follows along. A berry or a keycap sinks through it to show how deep you are. */
export function Gauge({ sections }: { sections: Section[] }) {
  return (
    <nav className="gauge" aria-label="Cake layers">
      <ol>
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-label={s.label} style={{ "--i": i } as React.CSSProperties}>
              <span aria-hidden="true"><span className="on-sweet">{s.label}</span><span className="on-dark">{s.id}/</span></span>
            </a>
          </li>
        ))}
      </ol>
      <div className="gauge-board" aria-hidden="true" />
      <div className="gauge-berry" aria-hidden="true">
        <img className="on-sweet" src="/cake/raspberry.webp" alt="" width={420} height={420} loading="lazy" />
        <img className="on-dark" src="/cake/keycap.webp" alt="" width={420} height={420} loading="lazy" />
      </div>
      <p className="gauge-depth on-dark" aria-hidden="true">000 mm</p>
    </nav>
  );
}
