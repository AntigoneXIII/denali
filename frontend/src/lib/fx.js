// Demo FX data for the currency tracker. Rates are ZAR per unit of the base
// currency. Swap for a live feed (e.g. exchangerate.host / a paid FX API) and
// wire into the trade-concentration component: a counterparty importing in a
// strengthening currency carries higher pass-through risk.

export const FX = [
  { pair: "USD / ZAR", rate: 18.42, change: -0.62, spark: [18.1, 18.3, 18.2, 18.5, 18.7, 18.6, 18.4, 18.55, 18.48, 18.42] },
  { pair: "EUR / ZAR", rate: 19.95, change: 0.34, spark: [19.7, 19.6, 19.8, 19.75, 19.9, 20.0, 19.88, 19.92, 19.9, 19.95] },
  { pair: "GBP / ZAR", rate: 23.18, change: -0.21, spark: [23.4, 23.3, 23.25, 23.1, 23.0, 23.2, 23.15, 23.22, 23.2, 23.18] },
  { pair: "CNY / ZAR", rate: 2.55, change: 0.12, spark: [2.52, 2.53, 2.51, 2.54, 2.56, 2.55, 2.54, 2.555, 2.55, 2.55] },
  { pair: "JPY / ZAR", rate: 0.118, change: -0.44, spark: [0.121, 0.12, 0.1195, 0.119, 0.1185, 0.118, 0.1182, 0.1179, 0.118, 0.118] },
  { pair: "AUD / ZAR", rate: 12.07, change: 0.28, spark: [11.9, 11.95, 12.0, 11.98, 12.05, 12.1, 12.04, 12.08, 12.06, 12.07] },
];

// FX exposure tied to seed counterparties (illustrative link to the risk data).
export const FX_EXPOSURE = [
  { entity: "Kalahari Resources", entityId: 8, ccy: "USD", note: "90% single-partner trade, USD-denominated", level: "elevated" },
  { entity: "Acme Holdings (Pty) Ltd", entityId: 3, ccy: "USD", note: "78% partner concentration in USD markets", level: "elevated" },
  { entity: "Cape Coastal Foods", entityId: 4, ccy: "EUR", note: "EU export receipts, EUR pass-through", level: "moderate" },
  { entity: "Highveld Steelworks", entityId: 7, ccy: "CNY", note: "Input costs indexed to CNY", level: "moderate" },
];

// Build an SVG polyline path from a spark series, normalised to a box.
export function sparkPath(series, w = 88, h = 30, pad = 3) {
  if (!series || series.length < 2) return "";
  const min = Math.min(...series), max = Math.max(...series);
  const span = max - min || 1;
  const step = (w - pad * 2) / (series.length - 1);
  return series
    .map((v, i) => {
      const x = pad + i * step;
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}
