import Link from "next/link";
import { projects } from "@/content/projects";
import { Layer } from "./layer";

export function Projects() {
  return (
    <Layer id="projects">
      <ol className="menu">
        {projects.filter((p) => p.featured).map((p) => (
          <li key={p.slug} className="entry">
            <div className="entry-line">
              <h3><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
              <span className="dots" aria-hidden="true" />
              <p className="entry-result">{p.headline}</p>
            </div>
            <div className="entry-sub">
              <p className="entry-kind">{p.kind}, {p.year}</p>
              {p.note && <p className="entry-kind">{p.note}</p>}
            </div>
            <p>{p.summary}</p>
            <ul className="stack" aria-label="Built with">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </li>
        ))}
      </ol>
      <h3 className="minor">More projects</h3>
      <ul className="shorts">
        {projects.filter((p) => !p.featured).map((p) => (
          <li key={p.slug}>
            <a href={p.links[0]!.href}>{p.title}</a>
            <p>{p.summary}</p>
            <span className="entry-kind">{p.headline}</span>
          </li>
        ))}
      </ul>
    </Layer>
  );
}
