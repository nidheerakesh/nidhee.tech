import type { ReactNode } from "react";
import { LayerBand } from "@/components/cake";
import { SideText } from "@/components/side-text";
import { sections } from "@/content/sections";
import type { SectionId } from "@/content/types";

/** The frame every section shares: its strip of cake on phones, its layer label and its heading. */
export function Layer({ id, children }: { id: SectionId; children: ReactNode }) {
  const index = sections.findIndex((s) => s.id === id);
  const section = sections[index]!;
  return (
    <section id={id} className="layer-section" aria-labelledby={`${id}-title`}>
      <LayerBand index={index} />
      <p className="kicker" aria-hidden="true">
        <span className="on-sweet">{section.layer}</span>
        <span className="on-dark">layer {index + 1}/{sections.length}</span>
      </p>
      <h2 id={`${id}-title`}><SideText sweet={section.sweet} dark={section.dark} /></h2>
      {children}
    </section>
  );
}
