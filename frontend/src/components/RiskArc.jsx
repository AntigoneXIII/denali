import { riskColor, band } from "../lib/risk";

// Semicircular gauge. The needle sits on the semantic risk scale, and the
// arc itself carries the same gradient used across map and graph.
export default function RiskArc({ score, size = 220 }) {
  const r = size / 2 - 16;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const startA = Math.PI; // 180deg
  const sweep = Math.PI; // half circle
  const pct = score == null ? 0 : Math.max(0, Math.min(100, score)) / 100;
  const needleA = startA + sweep * pct;

  const polar = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
  const [sx, sy] = polar(startA, r);
  const [ex, ey] = polar(startA + sweep, r);
  const [nx, ny] = polar(needleA, r - 4);
  const color = riskColor(score);

  // tick segments along the arc
  const ticks = [];
  for (let i = 0; i <= 10; i++) {
    const a = startA + sweep * (i / 10);
    const [x1, y1] = polar(a, r + 4);
    const [x2, y2] = polar(a, r + (i % 5 === 0 ? 12 : 8));
    ticks.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--faint)" strokeWidth={i % 5 === 0 ? 1.5 : 0.8} />);
  }

  return (
    <svg viewBox={`0 0 ${size} ${size * 0.66}`} width="100%" style={{ display: "block" }}>
      <defs>
        <linearGradient id="riskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--risk-low)" />
          <stop offset="40%" stopColor="var(--risk-mod)" />
          <stop offset="65%" stopColor="var(--risk-elev)" />
          <stop offset="100%" stopColor="var(--risk-crit)" />
        </linearGradient>
      </defs>
      <path d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />
      <path d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke="url(#riskGrad)" strokeWidth="14" strokeLinecap="round" opacity="0.32" />
      {/* active arc up to score */}
      <path
        d={describeArc(cx, cy, r, startA, needleA)}
        fill="none"
        stroke="url(#riskGrad)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {ticks}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill={color} stroke="var(--ink)" strokeWidth="2" />
      <text x={cx} y={cy - 26} textAnchor="middle" fontFamily="var(--mono)" fontWeight="700" fontSize="38" fill={color}>
        {score == null ? "—" : Math.round(score)}
      </text>
      <text x={cx} y={cy - 6} textAnchor="middle" fontFamily="var(--mono)" fontSize="11" letterSpacing="0.18em" fill="var(--muted)">
        {band(score).toUpperCase()}
      </text>
    </svg>
  );
}

function describeArc(cx, cy, r, a0, a1) {
  const [x0, y0] = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
  const [x1, y1] = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}
