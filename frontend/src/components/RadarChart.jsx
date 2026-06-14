import { useId } from "react";
import { riskColor, COMPONENT_LABELS } from "../lib/risk";

const KEYS = ["sanctions", "media", "trade", "ops", "network"];
const N = KEYS.length;
const ang = (i) => (Math.PI * 2 * i) / N - Math.PI / 2;

export default function RadarChart({ components, size = 200 }) {
  const uid  = useId().replace(/:/g, "");
  const cx   = size / 2;
  const cy   = size / 2;
  const r    = size * 0.35;
  const LEVELS = [0.25, 0.5, 0.75, 1];

  const vals  = KEYS.map(k => Math.max(0, Math.min(100, components?.[k] ?? 0)) / 100);
  const avg   = vals.reduce((s, v) => s + v, 0) / N * 100;

  const ptStr = (scale) =>
    KEYS.map((_, i) => {
      const a = ang(i);
      return `${cx + r * scale * Math.cos(a)},${cy + r * scale * Math.sin(a)}`;
    }).join(" ");

  const dataPts = KEYS.map((_, i) => [
    cx + r * vals[i] * Math.cos(ang(i)),
    cy + r * vals[i] * Math.sin(ang(i)),
  ]);

  const dataStr = dataPts.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ display: "block" }}>
      <defs>
        <radialGradient id={`rg_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor={riskColor(avg)} stopOpacity="0.5" />
          <stop offset="100%" stopColor={riskColor(avg)} stopOpacity="0.06" />
        </radialGradient>
      </defs>

      {/* Grid rings */}
      {LEVELS.map((lvl, gi) => (
        <polygon
          key={lvl}
          points={ptStr(lvl)}
          fill={lvl === 1 ? "rgba(255,255,255,0.012)" : "none"}
          stroke="var(--line)"
          strokeWidth={lvl === 1 ? 1.4 : 0.7}
          strokeDasharray={lvl < 1 ? "3,4" : undefined}
          style={{ animation: `radarRingIn 0.5s ${gi * 0.07}s both` }}
        />
      ))}

      {/* Axis spokes */}
      {KEYS.map((_, i) => {
        const a = ang(i);
        return (
          <line
            key={i}
            x1={cx} y1={cy}
            x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)}
            stroke="var(--line)" strokeWidth="0.7"
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataStr}
        fill={`url(#rg_${uid})`}
        stroke={riskColor(avg)}
        strokeWidth="2"
        strokeLinejoin="round"
        style={{ animation: "radarDataIn 0.7s 0.28s cubic-bezier(0.16,1,0.3,1) both" }}
      />

      {/* Data dots */}
      {dataPts.map(([x, y], i) => (
        <circle
          key={i} cx={x} cy={y} r="4"
          fill={riskColor(components?.[KEYS[i]] ?? 0)}
          stroke="var(--ink)" strokeWidth="1.5"
          className="radar-dot"
          style={{ animationDelay: `${0.38 + i * 0.06}s` }}
        />
      ))}

      {/* Axis labels */}
      {KEYS.map((k, i) => {
        const a   = ang(i);
        const lx  = cx + (r + 24) * Math.cos(a);
        const ly  = cy + (r + 24) * Math.sin(a);
        const anc = lx < cx - 3 ? "end" : lx > cx + 3 ? "start" : "middle";
        return (
          <text
            key={k} x={lx} y={ly}
            textAnchor={anc} dominantBaseline="middle"
            fontFamily="var(--mono)" fontSize="8.5" fill="var(--faint)" letterSpacing="0.06em"
          >
            {k.toUpperCase()}
          </text>
        );
      })}

      {/* Centre score */}
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
        fontFamily="var(--mono)" fontWeight="700" fontSize="17" fill={riskColor(avg)}>
        {avg.toFixed(0)}
      </text>
    </svg>
  );
}
