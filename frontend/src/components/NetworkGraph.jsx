import { useEffect, useRef, useState } from "react";
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from "d3-force";
import { riskColor } from "../lib/risk";

// Force-directed neighbourhood graph. Node colour = risk score; the focused
// entity is ringed. Same risk scale as the gauge and map.
export default function NetworkGraph({ graph, focusId, onSelect, width = 360, height = 300 }) {
  const [pos, setPos] = useState(null);
  const simRef = useRef(null);

  useEffect(() => {
    if (!graph || graph.nodes.length === 0) return;
    const nodes = graph.nodes.map((n) => ({ ...n }));
    const links = graph.edges.map((e) => ({ source: e.src_entity, target: e.dst_entity, ...e }));
    const sim = forceSimulation(nodes)
      .force("link", forceLink(links).id((d) => d.id).distance(90).strength(0.6))
      .force("charge", forceManyBody().strength(-260))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide(26))
      .stop();
    for (let i = 0; i < 220; i++) sim.tick();
    simRef.current = sim;
    setPos({ nodes, links });
    return () => sim.stop();
  }, [graph, width, height]);

  if (!pos) return <div style={{ color: "var(--muted)", fontSize: 13 }}>No linked entities.</div>;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: "block" }}>
      {pos.links.map((l, i) => (
        <g key={i}>
          <line
            x1={clamp(l.source.x, 20, width - 20)} y1={clamp(l.source.y, 20, height - 20)}
            x2={clamp(l.target.x, 20, width - 20)} y2={clamp(l.target.y, 20, height - 20)}
            stroke="var(--line)" strokeWidth={1 + (l.weight || 0.5) * 2}
          />
        </g>
      ))}
      {pos.nodes.map((n) => {
        const x = clamp(n.x, 20, width - 20);
        const y = clamp(n.y, 20, height - 20);
        const focus = n.id === focusId;
        const rad = focus ? 13 : 10;
        return (
          <g key={n.id} transform={`translate(${x},${y})`} style={{ cursor: "pointer" }} onClick={() => onSelect && onSelect(n.id)}>
            {focus && <circle r={rad + 5} fill="none" stroke={riskColor(n.score)} strokeWidth="1.5" opacity="0.5" />}
            <circle r={rad} fill={riskColor(n.score)} stroke="var(--ink)" strokeWidth="2" />
            <text y={rad + 13} textAnchor="middle" fontFamily="var(--mono)" fontSize="9.5" fill="var(--muted)">
              {n.name.length > 18 ? n.name.slice(0, 17) + "…" : n.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
