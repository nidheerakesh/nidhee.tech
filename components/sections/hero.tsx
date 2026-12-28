import { Art, LAYER, SCREEN } from "@/components/art";
import { Doodles } from "@/components/doodles";
import { TearButton } from "@/components/rip";
import { SideText } from "@/components/side-text";
import { profile } from "@/content/profile";
import { sections } from "@/content/sections";

/** The name, letter by letter: cut out of six papers on one side, painted in whitener on the other. */
function Letters({ children }: { children: string }) {
  let n = 0;
  return children.split(" ").map((word, w) => (
    <span key={word} aria-hidden="true">{w > 0 && " "}<span className="word">{[...word].map((letter, i) => <span key={i} className={`letter l${n++ % 6}`}>{letter}</span>)}</span></span>
  ));
}

export function Hero() {
  return (
    <section className="cover" aria-labelledby="name">
      <div className="cover-in">
        <div className="intro">
          <h1 id="name" aria-label={profile.name}><Letters>{profile.name}</Letters></h1>
          <div className="note">
            <p className="statement">{profile.statement}</p>
            <div className="actions">
              <a className="button button-main" href="#projects"><SideText sweet="See my projects" dark="ls projects/" /></a>
              <a className="button" href={profile.resume}><SideText sweet="Résumé" dark="open resume.pdf" /></a>
            </div>
          </div>
          <p className="why"><TearButton><SideText sweet="Tear the page" dark="Tear the page" plain="Tear the page to its other side" /></TearButton></p>
          <Doodles className="cover-doodles" items={[["bow", 74, -4, 4.5, 12, "pink"], ["graph", 88, 14, 4.5, -8, "lilac"], ["heart", 92, 78, 3, 14, "pink"]]} />
        </div>
        <div className="cake">
          <Art name="cake" className="big sweet" />
          <Art name="laptop" className="big dark" />
          {sections.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className="cake-label" aria-label={s.label} style={{
              "--sweet-x": `${LAYER.x * 100}%`, "--sweet-y": `${(LAYER.top + i * LAYER.step) * 100}%`,
              "--dark-x": `${SCREEN.x / 6}%`, "--dark-y": `${(SCREEN.top + i * SCREEN.step) / 7}%`,
            } as React.CSSProperties}>
              <svg viewBox="0 0 60 20" aria-hidden="true"><path d={i % 2 ? "M58 12C40 4 24 5 4 11M12 4 3 11l10 6" : "M58 8C42 15 22 16 4 10M13 3 3 10l9 7"} pathLength={1} /></svg>
              <span>{s.label}</span>
            </a>
          ))}
          <div className="doll"><Art name="doll" rim /></div>
        </div>
      </div>
    </section>
  );
}
