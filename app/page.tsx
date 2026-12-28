import { Art } from "@/components/art";
import { EasterEggs } from "@/components/easter-eggs";
import { Rip } from "@/components/rip";
import { About } from "@/components/sections/about";
import { Awards } from "@/components/sections/awards";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { OpenSource } from "@/components/sections/open-source";
import { Projects } from "@/components/sections/projects";
import { Research } from "@/components/sections/research";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Tabs } from "@/components/tabs";
import { sections } from "@/content/sections";
import { loadFigures } from "@/lib/figures";

export default async function Home() {
  const figures = await loadFigures();
  return (
    <>
      <SiteHeader />
      <main className="home">
        <div className="first">
          <div className="scene">
            <div className="scene-frame">
              <Hero />
              <div className="edge shade" aria-hidden="true" />
              <div className="edge fibre" aria-hidden="true" />
            </div>
          </div>
          <Projects />
        </div>
        <Experience />
        <OpenSource figures={figures} />
        <Research />
        <Awards />
        <About />
        <div className="shelf" aria-hidden="true">
          {(["bear", "octopus", "bunny", "star", "cat"] as const).map((name) => <Art key={name} name={name} rim />)}
          <span className="on-sweet"><Art name="strawberry" rim /></span>
          <span className="on-dark"><Art name="duck" rim /></span>
        </div>
        <Tabs sections={sections} />
        <Rip />
        <EasterEggs />
      </main>
      <SiteFooter />
    </>
  );
}
