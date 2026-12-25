import { profile } from "@/content/profile";
import { Layer } from "./layer";

export function About() {
  const { education } = profile;
  return (
    <Layer id="about">
      {profile.about.map((p) => <p key={p}>{p}</p>)}
      <h3 id="why" className="minor">Why a cake?</h3>
      {profile.why.long.map((p) => <p key={p}>{p}</p>)}
      <h3 className="minor">What I want next</h3>
      <p>{profile.next}</p>
      <h3 className="minor">Education</h3>
      <p>{education.degree}, {education.place}<br />{education.when}. {education.grade}.</p>
      <h3 className="minor">What I work with</h3>
      <dl className="skills">
        {profile.skills.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.items.join(", ")}</dd></div>)}
      </dl>
      <h3 id="contact" className="minor">Get in touch</h3>
      <p className="contact"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
      <ul className="contact-links">
        {profile.links.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
        <li><a href={profile.resume}>Résumé</a></li>
      </ul>
    </Layer>
  );
}
