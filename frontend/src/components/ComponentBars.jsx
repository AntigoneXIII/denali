import { riskColor, COMPONENT_LABELS } from "../lib/risk";

const WEIGHTS = { sanctions: 0.35, media: 0.25, trade: 0.2, ops: 0.1, network: 0.1 };

export default function ComponentBars({ components }) {
  if (!components) return null;
  const keys = ["sanctions", "media", "trade", "ops", "network"];
  return (
    <div>
      {keys.map((k) => {
        const v = components[k] ?? 0;
        return (
          <div key={k} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 13 }}>
                {COMPONENT_LABELS[k]}
                <span className="mono" style={{ color: "var(--faint)", fontSize: 11, marginLeft: 8 }}>
                  ×{WEIGHTS[k]}
                </span>
              </span>
              <span className="mono" style={{ fontSize: 13, fontWeight: 700, color: riskColor(v) }}>
                {v.toFixed(0)}
              </span>
            </div>
            <div style={{ height: 7, borderRadius: 4, background: "var(--ink)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${v}%`, background: riskColor(v), borderRadius: 4, transition: "width .5s ease" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
