import type { Pull } from "./types";

export const pulls: Pull[] = [
  { project: "Cirq", what: "Fixed wrong unitaries when control values were given as booleans.", href: "https://github.com/quantumlib/Cirq/pull/8420" },
  { project: "Deltakit", what: "Corrected the public exports of two modules and added a regression test for every namespace module.", href: "https://github.com/Deltakit/deltakit/pull/394" },
  { project: "Amazon Braket Examples", what: "Made notebooks about hyperparameters and optimizers findable in the examples index.", href: "https://github.com/amazon-braket/amazon-braket-examples/pull/965" },
  { project: "tqec", what: "Moved a docs-only package out of the runtime dependencies.", href: "https://github.com/tqec/tqec/pull/1114" },
  { project: "QuTiP", what: "Repaired broken links, code blocks and commands in the install guide.", href: "https://github.com/qutip/qutip/pull/3046" },
];

export const otherPulls: Pull[] = [
  { project: "tqec", what: "Corrected the user guide and architecture pages.", href: "https://github.com/tqec/tqec/pull/1112" },
];
