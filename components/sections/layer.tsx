import type { ReactNode } from "react";
import { Art } from "@/components/art";
import { Doodles } from "@/components/doodles";
import { Plush } from "@/components/plush";
import { SideText } from "@/components/side-text";
import { keepers } from "@/content/keepers";
import { sections } from "@/content/sections";
import type { SectionId } from "@/content/types";

/** The frame every section shares: a sheet of paper with a torn top edge, its heading, a toy and a few drawings. */
export function Layer({ id, children }: { id: SectionId; children: ReactNode }) {
  const index = sections.findIndex((s) => s.id === id);
  const section = sections[index]!;
  const { toys, doodles } = keepers[id];
  return (
    <section id={id} className={`sheet sheet-${index + 1}`} aria-labelledby={`${id}-title`}>
      <div className="sheet-in">
        <div className="sheet-top">
          <div className="title">
            <p className="kicker" aria-hidden="true">
              <span className="on-sweet">{section.layer}</span>
              <span className="on-dark">page {index + 1}/{sections.length}</span>
            </p>
            <h2 id={`${id}-title`}><SideText sweet={section.sweet} dark={section.dark} /></h2>
            <svg className="swipe on-dark" viewBox="0 0 300 22" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C70 5 150 8 296 7 210 11 120 12 40 18" pathLength={1} /></svg>
          </div>
          <Doodles className="page-doodles" items={doodles} />
          {toys.map((toy) => <Plush key={toy.name} name={toy.called} says={toy.says} side={toy.side && `on-${toy.side}`}><Art name={toy.name} rim /></Plush>)}
        </div>
        {children}
      </div>
    </section>
  );
}
