import { useEffect, useState } from "react";
import { riskColor } from "../lib/risk";

const BINS = [
  { label: "Low",      min: 0,  max: 25,  mid: 12 },
  { label: "Moderate", min: 25, max: 50,  mid: 37 },
  { label: "Elevated", min: 50, max: 75,  mid: 62 },
  { label: "Critical", min: 75, max: 101, mid: 88 },
];

export default function RiskHistogram({ entities }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = setTimeout(() => setReady(true), 60); return () => clearTimeout(t); }, []);

  const counts = BINS.map(b => ({
    ...b,
    count: entities.filter(e => (e.score ?? 0) >= b.min && (e.score ?? 0) < b.max).length,
  }));
  const maxC = Math.max(...counts.map(b => b.count), 1);

  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 100, padding: "4px 0 0" }}>
      {counts.map((b, i) => (
        <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: riskColor(b.mid) }}>{b.count}</span>
          <div
            style={{
              width: "100%",
              borderRadius: "4px 4px 0 0",
              background: riskColor(b.mid),
              opacity: 0.84,
              height: ready ? `${Math.max(b.count > 0 ? 10 : 2, (b.count / maxC) * 60)}px` : "2px",
              transition: `height 0.75s ${i * 0.1}s cubic-bezier(0.16,1,0.3,1)`,
            }}
          />
          <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>{b.label}</span>
        </div>
      ))}
    </div>
  );
}
