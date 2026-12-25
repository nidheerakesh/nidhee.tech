import { SideText } from "@/components/side-text";
import { profile } from "@/content/profile";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="name">
      <h1 id="name">{profile.name}</h1>
      <p className="statement">{profile.statement}</p>
      <div className="actions">
        <a className="button button-main" href="#projects"><SideText sweet="See my projects" dark="ls projects/" /></a>
        <a className="button" href={profile.resume}><SideText sweet="Résumé" dark="open resume.pdf" /></a>
      </div>
    </section>
  );
}
