import { awards, certifications } from "@/content/awards";
import { Doodle } from "@/components/doodles";
import { Layer } from "./layer";

const groups = ["Hackathons", "Contests and programmes"] as const;

export function Awards() {
  return (
    <Layer id="awards">
      {groups.map((group) => (
        <div key={group}>
          <h3 className="minor">{group}</h3>
          <ul className="rows awards">
            {awards.filter((a) => a.group === group).map((a) => (
              <li key={a.event} data-won={a.result === "Winner" || undefined}>
                {a.result === "Winner" && <Doodle name="trophy" className="butter sticker" />}
                <div className="entry-line">
                  <p className="row-title">{a.event}</p>
                  <span className="dots" aria-hidden="true" />
                  <p className="entry-result">{a.result}</p>
                </div>
                {(a.host || a.year) && <p className="entry-kind">{[a.host, a.year].filter(Boolean).join(", ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {certifications.length > 0 && (
        <div>
          <h3 className="minor">Certifications</h3>
          <ul className="rows awards">
            {certifications.map((c) => (
              <li key={c.href}><a href={c.href}>{c.name}</a><p className="entry-kind">{c.issuer}, {c.date}</p></li>
            ))}
          </ul>
        </div>
      )}
    </Layer>
  );
}
