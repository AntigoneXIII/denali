import { riskColor } from "../lib/risk";

const SECTORS = ["mining", "manufacturing", "logistics", "financial", "agriculture", "telecoms", "software"];
const BANDS = [
  { key: "low",      label: "LOW",  mid: 12 },
  { key: "moderate", label: "MOD",  mid: 37 },
  { key: "elevated", label: "ELEV", mid: 62 },
  { key: "critical", label: "CRIT", mid: 88 },
];

function scoreBand(score) {
  if (score == null || score < 25) return "low";
  if (score < 50) return "moderate";
  if (score < 75) return "elevated";
  return "critical";
}

export default function SectorMatrix({ entities }) {
  const matrix = Object.fromEntries(
    SECTORS.map(s => [s, Object.fromEntries(BANDS.map(b => [b.key, 0]))])
  );
  entities.forEach(e => {
    const s = e.sector?.toLowerCase();
    const b = scoreBand(e.score);
    if (s && matrix[s]) matrix[s][b] = (matrix[s][b] || 0) + 1;
  });

  const maxC = Math.max(...SECTORS.flatMap(s => BANDS.map(b => matrix[s][b.key])), 1);

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", fontFamily: "var(--mono)", fontSize: 11 }}>
        <thead>
          <tr>
            <th style={{ padding: "4px 12px 10px", textAlign: "left", color: "var(--faint)", fontWeight: 400, letterSpacing: "0.12em" }}>
              SECTOR
            </th>
            {BANDS.map(b => (
              <th key={b.key} style={{ padding: "4px 12px 10px", color: riskColor(b.mid), fontWeight: 700, letterSpacing: "0.1em" }}>
                {b.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SECTORS.map((s, si) => (
            <tr key={s}>
              <td style={{ padding: "7px 12px", color: "var(--muted)", textTransform: "capitalize", whiteSpace: "nowrap", borderBottom: "1px solid var(--line)" }}>
                {s}
              </td>
              {BANDS.map((b, bi) => {
                const c      = matrix[s][b.key];
                const inten  = c / maxC;
                const col    = riskColor(b.mid);
                const alpha  = Math.round(inten * 52 + (c > 0 ? 14 : 0)).toString(16).padStart(2, "0");
                return (
                  <td key={b.key} style={{ padding: "7px 12px", textAlign: "center", borderBottom: "1px solid var(--line)" }}>
                    <div
                      className="matrix-cell"
                      style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: 34, height: 26, borderRadius: 5,
                        background: c > 0 ? `${col}${alpha}` : "transparent",
                        border:     `1px solid ${c > 0 ? col + "44" : "transparent"}`,
                        color:      c > 0 ? col : "var(--line)",
                        fontWeight: c > 0 ? 700 : 400,
                        fontSize: 13,
                        animationDelay: `${(si * BANDS.length + bi) * 0.025}s`,
                      }}
                    >
                      {c || "·"}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
