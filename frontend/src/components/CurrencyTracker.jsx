import { FX, FX_EXPOSURE, sparkPath } from "../lib/fx";
import { riskColor } from "../lib/risk";

// The currency-symbol motif (official brand asset, transparent background).
export function CurrencyMotif() {
  return (
    <div className="currency-motif" aria-hidden="true">
      <img src="/denali-currency.png" alt="" />
    </div>
  );
}

function changeColor(ch) {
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
