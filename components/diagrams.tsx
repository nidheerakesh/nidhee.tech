import type { ReactNode } from "react";

function Diagram({ label, caption, height, children }: { label: string; caption: string; height: number; children: ReactNode }) {
  return (
    <figure className="diagram">
      <div className="diagram-scroll" tabIndex={0} role="group" aria-label="Diagram">
        <svg viewBox={`0 0 640 ${height}`} role="img" aria-label={label}>{children}</svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Box({ x, y, w, h = 44, text, solid }: { x: number; y: number; w: number; h?: number; text: string; solid?: boolean }) {
  return (
    <g className={solid ? "box solid" : "box"}>
      <rect x={x} y={y} width={w} height={h} rx={4} />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle">{text}</text>
    </g>
  );
}

const Wire = ({ d }: { d: string }) => <path className="wire" d={d} />;

function EvidenceGraph() {
  const agents = ["Manifest", "Bytecode", "Network", "Crypto"];
  const nodes = [[318, 60], [380, 36], [398, 108], [318, 138], [362, 186], [412, 170]] as const;
  const edges = [[0, 1], [0, 2], [1, 2], [0, 3], [2, 3], [3, 4], [2, 5], [4, 5]] as const;
  return (
    <Diagram height={250} label="Four agents, for manifest, bytecode, network and crypto, feed one evidence graph. The graph is scored to give a verdict and the reasons for it." caption="Four agents read the app. Their findings meet in one graph, which gives a verdict and its reasons.">
      {agents.map((name, i) => (
        <g key={name}>
          <Wire d={`M130 ${40 + i * 54}H190L${nodes[[0, 3, 3, 4][i]!]![0] - 12} ${nodes[[0, 3, 3, 4][i]!]![1]}`} />
          <Box x={10} y={18 + i * 54} w={120} text={name} />
        </g>
      ))}
      {edges.map(([a, b]) => <Wire key={`${a}${b}`} d={`M${nodes[a]![0]} ${nodes[a]![1]}L${nodes[b]![0]} ${nodes[b]![1]}`} />)}
      {nodes.map(([x, y], i) => <circle key={x + y} className={i === 0 || i === 2 || i === 3 ? "node hot" : "node"} cx={x} cy={y} r={11} />)}
      <Wire d="M424 111H458M490 86H458V138H490" />
      <Box x={490} y={64} w={140} text="Verdict" solid />
      <Box x={490} y={116} w={140} text="Reasons" />
      <text x={365} y={232} textAnchor="middle">Evidence graph</text>
    </Diagram>
  );
}

function Circuit() {
  return (
    <Diagram height={210} label="A two-qubit circuit. Both qubits take in the past day, week and month, pass through trained rotations, are entangled, and are measured to give odds for four volatility levels." caption="Simplified. Two qubits take in recent volatility, and measuring them gives odds for four levels.">
      {[60, 130].map((y, i) => (
        <g key={y}>
          <text x={10} y={y + 5}>q{i}</text>
          <Wire d={`M36 ${y}H480`} />
          <Box x={60} y={y - 22} w={124} text="Data in" />
          <Box x={210} y={y - 22} w={100} text="Trained" />
          <Box x={400} y={y - 22} w={80} text="Read" />
        </g>
      ))}
      <Wire d="M355 60V142" />
      <circle className="node hot" cx={355} cy={60} r={6} />
      <circle className="ring" cx={355} cy={130} r={12} />
      <Wire d="M343 130H367" />
      <text x={355} y={184} textAnchor="middle">Entangled</text>
      {["Calm", "Normal", "Wild", "Extreme"].map((level, i) => (
        <g key={level}>
          <Wire d={`M480 95L520 ${38 + i * 38}`} />
          <text x={528} y={43 + i * 38}>{level}</text>
        </g>
      ))}
    </Diagram>
  );
}

function TimeSplit() {
  return (
    <Diagram height={140} label="A timeline of 49 steps. The model trains on steps 1 to 34 and is tested on steps 35 to 49." caption="The model trains on the past and is tested on the future. Mixing the two would flatter it.">
      {Array.from({ length: 49 }, (_, i) => (
        <rect key={i} className={i < 34 ? "bar" : "bar hot"} x={10 + i * 12.7} y={40} width={9} height={46} rx={2} />
      ))}
      <Wire d="M441 26V100" />
      <text x={10} y={26}>Train: steps 1 to 34</text>
      <text x={452} y={26}>Test: steps 35 to 49</text>
      <text x={10} y={118}>About 2 weeks per step</text>
    </Diagram>
  );
}

function SkillMatching() {
  const people = ["Woman 1", "Woman 2", "Woman 3", "Woman 4"];
  const skills = ["Stitching", "Packing", "Cooking"];
  const has = [[0, 0], [1, 0], [2, 1], [3, 2]] as const;
  return (
    <Diagram height={240} label="Four women are linked to the skills they have: stitching, packing and cooking. An order needs stitching and packing, so three of them form a team." caption="One order needs two skills. Loom finds the people who cover it together.">
      {has.map(([p, s]) => <path key={p} className={s < 2 ? "wire hot" : "wire"} d={`M130 ${40 + p * 54}L260 ${60 + s * 60}`} />)}
      {[0, 1].map((s) => <path key={s} className="wire hot" d={`M380 ${60 + s * 60}L480 90`} />)}
      {people.map((name, i) => <Box key={name} x={10} y={18 + i * 54} w={120} text={name} />)}
      {skills.map((name, i) => <Box key={name} x={260} y={38 + i * 60} w={120} text={name} />)}
      <Box x={480} y={68} w={150} text="Large order" solid />
    </Diagram>
  );
}

function LessonFlow() {
  const steps = ["Learn a step", "Try it", "Use it", "Review"];
  return (
    <Diagram height={150} label="Each lesson goes from learning a step, to trying it on a pretend phone, to using it for real, to a review days later that leads back to the start." caption="Practice happens on a pretend phone first, so a mistake costs nothing.">
      {steps.map((name, i) => (
        <g key={name}>
          {i > 0 && <Wire d={`M${i * 164 - 26} 52H${i * 164 + 8}m-7-5 7 5-7 5`} />}
          <Box x={8 + i * 164} y={30} w={130} text={name} solid={i === 1} />
        </g>
      ))}
      <Wire d="M565 74V112H73V78m-5 7 5-7 5 7" />
      <text x={319} y={134} textAnchor="middle">Comes back days later</text>
    </Diagram>
  );
}

export const diagrams: Record<string, () => ReactNode> = {
  apksentinel: EvidenceGraph,
  "quantum-volatility": Circuit,
  "crypto-graph": TimeSplit,
  loom: SkillMatching,
  sahayi: LessonFlow,
};
