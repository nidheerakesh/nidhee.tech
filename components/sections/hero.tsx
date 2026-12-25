import { SideText } from "@/components/side-text";
import { TwirlButton } from "@/components/twirl";
import { profile } from "@/content/profile";

/** On the dark side the same facts sit in a terminal window, each after the command that would print it. */
function Prompt({ children }: { children: string }) {
  return <p className="prompt on-dark" aria-hidden="true"><span>{children}</span></p>;
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="name">
      <div className="window">
        <p className="window-title on-dark" aria-hidden="true">nidhi@nidhee.tech: ~</p>
        <Prompt>whoami</Prompt>
        <h1 id="name">{profile.name}</h1>
        <Prompt>cat now.txt</Prompt>
        <p className="statement">{profile.statement}</p>
        <Prompt>ls</Prompt>
        <div className="actions">
          <a className="button button-main" href="#projects"><SideText sweet="See my projects" dark="ls projects/" /></a>
          <a className="button" href={profile.resume}><SideText sweet="Résumé" dark="open resume.pdf" /></a>
        </div>
        <Prompt>cat why-a-cake.txt</Prompt>
        <p className="why">{profile.why.short} <TwirlButton /></p>
        <p className="prompt on-dark" aria-hidden="true"><i className="cursor" /></p>
      </div>
    </section>
  );
}
