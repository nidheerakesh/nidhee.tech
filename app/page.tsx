import { Cake } from "@/components/cake";
import { CakeStage } from "@/components/cake-stage";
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
        <Hero />
        <div className="cake-column"><CakeStage><Cake sections={sections} /></CakeStage></div>
        <div className="layers">
          <Projects />
          <Experience />
          <OpenSource figures={figures} />
          <Research />
          <Awards />
          <About />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
