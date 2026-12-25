import { Cake } from "@/components/cake";
import { Dive } from "@/components/dive";
import { Gauge } from "@/components/filling";
import { About } from "@/components/sections/about";
import { Awards } from "@/components/sections/awards";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { OpenSource } from "@/components/sections/open-source";
import { Projects } from "@/components/sections/projects";
import { Research } from "@/components/sections/research";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { sections } from "@/content/sections";
import { loadFigures } from "@/lib/figures";

export default async function Home() {
  const figures = await loadFigures();
  return (
    <>
      <SiteHeader />
      <main className="home">
        <div className="scene">
          <div className="scene-frame">
            <Hero />
            <div className="scene-cake"><Cake sections={sections} /></div>
            <canvas className="scene-film" aria-hidden="true" />
            <div className="scene-cover tone-a" aria-hidden="true" />
          </div>
        </div>
        <div className="layers">
          <Projects />
          <Experience />
          <OpenSource figures={figures} />
          <Research />
          <Awards />
          <About />
          <div className="cake-foot" aria-hidden="true" />
        </div>
        <Gauge sections={sections} />
        <Dive />
      </main>
      <SiteFooter />
    </>
  );
}
