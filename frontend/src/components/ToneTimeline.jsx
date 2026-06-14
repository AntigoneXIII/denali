import { useEffect, useId, useRef } from "react";
import { riskColor } from "../lib/risk";

export default function ToneTimeline({ events }) {
  const uid     = useId().replace(/:/g, "");
  const lineRef = useRef(null);

  const sorted = [...(events || [])].sort((a, b) => new Date(a.occurred_at) - new Date(b.occurred_at));
  if (sorted.length < 2) return null;

  const W = 400, H = 96, PX = 22, PY = 14;
  const tones = sorted.map(e => e.tone ?? 0);
  const minT  = Math.min(...tones, -10);
  const maxT  = Math.max(...tones, 2);
  const rng   = maxT - minT || 1;

  const xs = (i) => PX + (i / (sorted.length - 1)) * (W - PX * 2);
  const ys = (v) => PY + ((maxT - v) / rng) * (H - PY * 2 - 14);
  const z   = ys(0);

  const pts   = sorted.map((e, i) => [xs(i), ys(e.tone ?? 0)]);
  const lineD = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  const areaD = `M ${pts[0][0]} ${z} ${pts.map(([x, y]) => `L ${x} ${y}`).join(" ")} L ${pts[pts.length - 1][0]} ${z} Z`;

  const avgTone = tones.reduce((s, v) => s + v, 0) / tones.length;
  const col     = riskColor(Math.max(0, -avgTone * 10));

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    el.style.strokeDasharray  = `${len}`;
    el.style.strokeDashoffset = `${len}`;
    requestAnimationFrame(() => {
      el.style.transition      = "stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1)";
      el.style.strokeDashoffset = "0";
    });
  }, [events]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`ta_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={col} stopOpacity="0.28" />
          <stop offset="100%" stopColor={col} stopOpacity="0"    />
        </linearGradient>
      </defs>

      {/* Zero baseline */}
      <line x1={PX} y1={z} x2={W - PX} y2={z} stroke="var(--line)" strokeWidth="1" strokeDasharray="4,4" />
      <text x={PX} y={z - 4} fontFamily="var(--mono)" fontSize="8" fill="var(--faint)">0</text>

      {/* Area */}
      <path d={areaD} fill={`url(#ta_${uid})`} />

      {/* Animated line */}
      <path ref={lineRef} d={lineD} fill="none" stroke={col} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

      {/* Data dots */}
      {pts.map(([x, y], i) => (
        <circle
          key={i} cx={x} cy={y} r="3.5"
          fill={riskColor(Math.max(0, -(sorted[i].tone ?? 0) * 10))}
          stroke="var(--ink)" strokeWidth="1.5"
          className="radar-dot"
          style={{ animationDelay: `${0.9 + i * 0.1}s` }}
        />
      ))}

      {/* X-axis date labels (first, middle, last) */}
      {sorted.map((e, i) => {
        const isEdge = i === 0 || i === sorted.length - 1;
        const isMid  = sorted.length > 4 && i === Math.floor(sorted.length / 2);
        if (!isEdge && !isMid) return null;
        const anc = i === 0 ? "start" : i === sorted.length - 1 ? "end" : "middle";
        return (
          <text key={i} x={xs(i)} y={H - 1} textAnchor={anc} fontFamily="var(--mono)" fontSize="9" fill="var(--faint)">
            {new Date(e.occurred_at).toLocaleDateString("en-ZA", { day: "2-digit", month: "short" })}
          </text>
        );
      })}
    </svg>
  );
}
