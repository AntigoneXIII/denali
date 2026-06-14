import { FX, FX_EXPOSURE, sparkPath } from "../lib/fx";
import { riskColor } from "../lib/risk";

// Overlapping currency-symbol motif (the brand's typographic mark for the
// currency tracker).
const GLYPHS = [
  { c: "$", size: 150, x: "30%", y: "8%", rot: -8, o: 1 },
  { c: "€", size: 190, x: "44%", y: "0%", rot: 6, o: 1 },
  { c: "¥", size: 150, x: "60%", y: "10%", rot: -4, o: 0.92 },
  { c: "R", size: 130, x: "52%", y: "44%", rot: 8, o: 0.5 },
  { c: "£", size: 140, x: "38%", y: "40%", rot: -10, o: 0.85 },
  { c: "₿", size: 120, x: "64%", y: "46%", rot: 12, o: 0.7 },
];

export function CurrencyMotif() {
  return (
    <div className="currency-motif" aria-hidden="true">
      {GLYPHS.map((g, i) => (
        <span
          key={i}
          style={{
            fontSize: g.size,
            left: g.x,
            top: g.y,
            opacity: g.o,
            transform: `rotate(${g.rot}deg)`,
          }}
        >
          {g.c}
        </span>
      ))}
    </div>
  );
}

function changeColor(ch) {
  // up = cool teal, down = brand flame (purely directional, not good/bad)
  return ch >= 0 ? "var(--risk-low)" : "var(--flame)";
}

export function FxBoard({ rows = FX }) {
  return (
    <div className="fx-board">
      {rows.map((r) => (
        <div className="fx-row" key={r.pair}>
          <span className="fx-pair">{r.pair}</span>
          <span className="fx-rate">{r.rate < 1 ? r.rate.toFixed(4) : r.rate.toFixed(2)}</span>
          <svg className="fx-spark" viewBox="0 0 88 30" width="88" height="30">
            <path d={sparkPath(r.spark)} fill="none" stroke={changeColor(r.change)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="fx-change" style={{ color: changeColor(r.change) }}>
            {r.change >= 0 ? "+" : ""}{r.change.toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}

// Full tracker page body (used at /app/currency).
export function CurrencyExposure({ onSelect }) {
  return (
    <div>
      {FX_EXPOSURE.map((x) => {
        const score = x.level === "elevated" ? 68 : 40;
        return (
          <div className="list-item" key={x.entityId} onClick={() => onSelect && onSelect(x.entityId)}>
            <span className="chip" style={{ background: riskColor(score) }}>{x.ccy}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <div className="nm">{x.entity}</div>
              <div className="meta">{x.note}</div>
            </span>
          </div>
        );
      })}
    </div>
  );
}
