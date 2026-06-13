// The signature: one semantic risk scale used by the gauge, map, and graph.
// 0 = calm (teal) ... 100 = critical (red). Piecewise RGB interpolation.

const STOPS = [
  { at: 0, rgb: [61, 166, 138] },   // --risk-low
  { at: 40, rgb: [224, 179, 65] },  // --risk-mod
  { at: 65, rgb: [224, 134, 65] },  // --risk-elev
  { at: 100, rgb: [214, 69, 91] },  // --risk-crit
];

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

export function riskColor(score) {
  if (score == null) return "#5b6a8c"; // unknown -> faint
  const s = Math.max(0, Math.min(100, score));
  for (let i = 0; i < STOPS.length - 1; i++) {
    const lo = STOPS[i];
    const hi = STOPS[i + 1];
    if (s >= lo.at && s <= hi.at) {
      const t = (s - lo.at) / (hi.at - lo.at || 1);
      const [r, g, b] = lo.rgb.map((c, k) => lerp(c, hi.rgb[k], t));
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  return "#d6455b";
}

export function band(score) {
  if (score == null) return "unscored";
  if (score < 25) return "low";
  if (score < 50) return "moderate";
  if (score < 75) return "elevated";
  return "critical";
}

export const COMPONENT_LABELS = {
  sanctions: "Sanctions / PEP",
  media: "Adverse media",
  trade: "Trade concentration",
  ops: "Loadshedding ops",
  network: "Network bleed",
};
