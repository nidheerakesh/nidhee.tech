import Link from "next/link";
import { Doodle, type DoodleName } from "@/components/doodles";
import { projects } from "@/content/projects";
import { Layer } from "./layer";

const STICKERS: Record<string, readonly [DoodleName, string]> = {
  apksentinel: ["bug", "pink"], "quantum-volatility": ["atom", "lilac"], "crypto-graph": ["graph", "mint"], loom: ["branch", "butter"], sahayi: ["heart", "pink"],
};

export function Projects() {
  return (
    <Layer id="projects">
      <ol className="menu">
        {projects.filter((p) => p.featured).map((p) => (
          <li key={p.slug} className="entry card">
            {STICKERS[p.slug] && <Doodle name={STICKERS[p.slug]![0]} className={`sticker ${STICKERS[p.slug]![1]}`} />}
            <div className="entry-line">
              <h3><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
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
