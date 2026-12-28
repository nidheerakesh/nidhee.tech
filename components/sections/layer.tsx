import type { ReactNode } from "react";
import { Doodles } from "@/components/doodles";
import { Fruit } from "@/components/filling";
import { Plush } from "@/components/plush";
import { SideText } from "@/components/side-text";
import { keepers } from "@/content/keepers";
import { sections } from "@/content/sections";
import type { SectionId } from "@/content/types";

/** The frame every section shares: a full-width layer of cake, its label and its heading. */
export function Layer({ id, children }: { id: SectionId; children: ReactNode }) {
  const index = sections.findIndex((s) => s.id === id);
  const section = sections[index]!;
  const company = keepers[id];
  return (
    <section id={id} className={`slab ${index % 2 ? "tone-b" : "tone-a"}`} aria-labelledby={`${id}-title`}>
      <div className="crumb" data-drift="0.07" aria-hidden="true" />
      <div className="seam" aria-hidden="true" />
      <Fruit seed={index} />
      <Doodles className="page-doodles" items={company.doodles} />
      <div className="layer-section">
      <p className="kicker" aria-hidden="true">
        <span className="on-sweet">{section.layer}</span>
        <span className="on-dark">layer {index + 1}/{sections.length}</span>
      </p>
      <h2 id={`${id}-title`}><SideText sweet={section.sweet} dark={section.dark} /></h2>
      {children}
      </div>
      <Plush name={company.plush} says={company.says} />
    </section>
  );
}
