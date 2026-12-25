import { experience } from "@/content/experience";
import { Layer } from "./layer";

export function Experience() {
  return (
    <Layer id="experience">
      <ul className="rows">
        {experience.map((role) => (
          <li key={role.place}>
            <div className="entry-line">
              <h3 className="row-title">{role.title}</h3>
              <span className="dots" aria-hidden="true" />
              {role.when && <p className="entry-result">{role.when}</p>}
            </div>
            <p className="entry-kind">{role.place}</p>
            {role.points && <ul className="points">{role.points.map((p) => <li key={p}>{p}</li>)}</ul>}
          </li>
        ))}
      </ul>
    </Layer>
  );
}
