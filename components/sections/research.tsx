import Link from "next/link";
import { Layer } from "./layer";

export function Research() {
  return (
    <Layer id="research">
      <p>Most of my work starts with one question: what does the evidence look like once you join it up?</p>
      <dl className="ideas">
        <div>
          <dt>Malware as a graph</dt>
          <dd>An app is a web of permissions, calls and addresses. In <Link href="/projects/apksentinel/">APKSentinel</Link>, a graph network learns which patterns look malicious, and an explainer shows which parts it relied on.</dd>
        </div>
        <div>
          <dt>Fraud as a graph</dt>
          <dd>Payments link people who would look harmless alone. <Link href="/projects/crypto-graph/">Crypto Graph</Link> taught me that good neighbour features can beat a graph network, so I test the simple model first.</dd>
        </div>
        <div>
          <dt>Quantum models, tested fairly</dt>
          <dd>In the <Link href="/projects/quantum-volatility/">Quantum Volatility Forecaster</Link>, we wrote the test plan before training. Our circuit beat the published one and still lost to a classical model, and we say so.</dd>
        </div>
      </dl>
    </Layer>
  );
}
