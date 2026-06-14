import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEntity } from "../api";
import { riskColor, band } from "../lib/risk";
import RiskArc from "../components/RiskArc";
import ComponentBars from "../components/ComponentBars";
import SignalFeed from "../components/SignalFeed";
import NetworkGraph from "../components/NetworkGraph";

export default function EntityDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [e, setE] = useState(null);

  useEffect(() => {
    setE(null);
    getEntity(id).then(setE);
  }, [id]);

  if (!e) return <div className="main" style={{ color: "var(--muted)" }}>Loading dossier…</div>;

  const sd = e.score_detail || { total_score: e.score, components: e.components, explanation: [] };
  const meta = e.metadata || {};

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand" style={{ cursor: "pointer" }} onClick={() => nav("/")}>
          <div className="brand-mark" />
          <div>
            <div className="brand-name">denali</div>
            <div className="brand-sub">Risk Console</div>
          </div>
        </div>
        <button className="btn ghost" style={{ width: "100%" }} onClick={() => nav("/app")}>← Back to console</button>
        <hr className="divider" />
        <RiskArc score={sd.total_score} />
        <div style={{ textAlign: "center", marginTop: 4 }}>
          <div style={{ fontWeight: 600 }}>{e.canonical_name}</div>
          <div className="mono" style={{ color: "var(--muted)", fontSize: 12 }}>
            {meta.city || ""}{meta.city ? " · " : ""}{e.sector} · {e.country_iso2 || "ZA"}
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="eyebrow" style={{ marginBottom: 6 }}>Counterparty dossier</div>
        <h1 style={{ fontSize: 28, marginBottom: 4 }}>{e.canonical_name}</h1>
        <div className="mono" style={{ color: "var(--muted)", marginBottom: 22 }}>
          Risk {Math.round(sd.total_score ?? 0)} ·{" "}
          <span style={{ color: riskColor(sd.total_score) }}>{band(sd.total_score).toUpperCase()}</span>
        </div>

        <div className="grid-2">
          <div className="panel">
            <div className="panel-head"><h3 style={{ fontSize: 15 }}>Score breakdown</h3><span className="eyebrow">weighted</span></div>
            <div className="panel-body"><ComponentBars components={sd.components} /></div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3 style={{ fontSize: 15 }}>Linked entities</h3><span className="eyebrow">1-hop</span></div>
            <div className="panel-body">
              <NetworkGraph graph={e.graph} focusId={e.id} onSelect={(nid) => nav(`/app/entity/${nid}`)} />
            </div>
          </div>
        </div>

        <div className="panel" style={{ marginTop: 18 }}>
          <div className="panel-head"><h3 style={{ fontSize: 15 }}>Signal feed</h3><span className="eyebrow">adverse media · tone</span></div>
          <div className="panel-body"><SignalFeed events={e.events} /></div>
        </div>

        {sd.explanation && sd.explanation.length > 0 && (
          <div className="panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><h3 style={{ fontSize: 15 }}>Why this score</h3><span className="eyebrow">top evidence</span></div>
            <div className="panel-body">
              {sd.explanation.map((x, i) => (
                <div className="feed-row" key={i}>
                  <span className="feed-tone" style={{ color: riskColor(Math.max(0, -(x.tone ?? 0) * 10)) }}>{x.tone == null ? "—" : x.tone.toFixed(1)}</span>
                  <span style={{ fontSize: 13.5 }}>{x.title}</span>
                  <span />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
