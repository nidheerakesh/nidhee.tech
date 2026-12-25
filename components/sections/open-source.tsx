import { otherPulls, pulls } from "@/content/open-source";
import type { Figures } from "@/content/types";
import { Layer } from "./layer";

export function OpenSource({ figures }: { figures: Figures }) {
  const all = [...pulls, ...otherPulls];
  const sva = figures.topRepos.find((r) => r.repo === "moneytosms/Sva")?.merged;
  const stats = [
    { label: "contributions on GitHub", value: figures.contributions },
    { label: "LeetCode problems solved", value: figures.leetcodeSolved },
    { label: "Codeforces rating", value: figures.codeforcesRating },
    { label: "CodeChef rating", value: figures.codechefRating },
  ];
  return (
    <Layer id="open-source">
      <p>I contribute to quantum computing software. These {all.length} pull requests are merged into {pulls.length} established projects.</p>
      <ul className="pulls">
        {all.map((pull) => (
          <li key={pull.href}>
            <a href={pull.href}>{pull.project} <span className="pull-number">#{pull.href.split("/").pop()}</span></a>
            <p>{pull.what}</p>
          </li>
        ))}
      </ul>
      <h3 className="minor">On GitHub overall</h3>
      <p>
        {figures.mergedPrs} merged pull requests across {figures.prRepos} repositories outside my own.
        {sva ? ` ${sva} of them are in Sva, a team project.` : null}
      </p>
      <dl className="stats">
        {stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value.toLocaleString("en-IN")}</dd></div>)}
      </dl>
    </Layer>
  );
}
