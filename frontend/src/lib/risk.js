// The signature: one semantic risk scale used by the gauge, map, and graph.
// Harmonised with the Denali palette — low risk is a cool teal, high risk
// glows in the brand flame, so the data encoding reinforces the brand.

const STOPS = [
  { at: 0, rgb: [63, 191, 166] },   // --risk-low  teal
  { at: 42, rgb: [255, 194, 75] },  // --risk-mod  amber
  { at: 66, rgb: [255, 122, 26] },  // --risk-elev orange
  { at: 100, rgb: [245, 50, 10] },  // --risk-crit flame
];

function lerp(a, b, t) { return Math.round(a + (b - a) * t); }

export function riskColor(score) {
  if (score == null) return "#8c7aa6";
  const s = Math.max(0, Math.min(100, score));
  for (let i = 0; i < STOPS.length - 1; i++) {
    const lo = STOPS[i], hi = STOPS[i + 1];
    if (s >= lo.at && s <= hi.at) {
      const t = (s - lo.at) / (hi.at - lo.at || 1);
      const [r, g, b] = lo.rgb.map((c, k) => lerp(c, hi.rgb[k], t));
      return `rgb(${r}, ${g}, ${b})`;
    }
  }
  return "#f5320a";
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
