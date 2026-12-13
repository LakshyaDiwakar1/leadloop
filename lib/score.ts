export type Lead = {
  id: string; name: string; email: string; course: string; source: string;
  timeline: string; message: string; budget_ok: boolean; wants_demo: boolean; stage: string;
};

const LABELS = ["Joining this month", "Joining in 1-3 months", "Budget fits", "Wants a demo", "Came by referral", "Wrote a detailed question"];

const features = (l: Lead) => [
  l.timeline === "This month", l.timeline === "In 1-3 months", l.budget_ok,
  l.wants_demo, l.source === "Referral", (l.message ?? "").length > 30,
].map(Number);

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

// Synthetic training data (fixed seed, so results are repeatable)
function synthetic() {
  let s = 42;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const truth = [2.2, 0.9, 1.5, 1.8, 1.1, 0.6];
  return Array.from({ length: 800 }, () => {
    const x = truth.map(() => (rand() < 0.4 ? 1 : 0));
    const p = sigmoid(x.reduce((z, v, i) => z + v * truth[i], -3));
    return { x, y: rand() < p ? 1 : 0 };
  });
}

// Logistic regression trained with gradient descent; learns from Won/Lost leads too
export function train(leads: Lead[]) {
  const real = leads.filter((l) => l.stage === "won" || l.stage === "lost")
    .map((l) => ({ x: features(l), y: l.stage === "won" ? 1 : 0 }));
  const data = [...synthetic(), ...real];
  const w = [0, 0, 0, 0, 0, 0];
  let b = 0;
  for (let epoch = 0; epoch < 300; epoch++) {
    const g = [0, 0, 0, 0, 0, 0];
    let gb = 0;
    for (const { x, y } of data) {
      const err = sigmoid(x.reduce((z, v, i) => z + v * w[i], b)) - y;
      x.forEach((v, i) => (g[i] += err * v));
      gb += err;
    }
    g.forEach((v, i) => (w[i] -= (0.5 * v) / data.length));
    b -= (0.5 * gb) / data.length;
  }
  return (l: Lead) => {
    const x = features(l);
    return {
      score: Math.round(100 * sigmoid(x.reduce((z, v, i) => z + v * w[i], b))),
      reasons: LABELS.filter((_, i) => x[i]),
    };
  };
}