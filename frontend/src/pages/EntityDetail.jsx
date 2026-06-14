import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Wordmark from "../components/Wordmark";
import { getEntity } from "../api";
import { riskColor, band } from "../lib/risk";
import RiskArc from "../components/RiskArc";
import ComponentBars from "../components/ComponentBars";
import RadarChart from "../components/RadarChart";
import SignalFeed from "../components/SignalFeed";
import ToneTimeline from "../components/ToneTimeline";
import NetworkGraph from "../components/NetworkGraph";

export default function EntityDetail() {
  const { id } = useParams();
  const nav     = useNavigate();
  const [e, setE] = useState(null);

  useEffect(() => {
    setE(null);
    getEntity(id).then(setE);
  }, [id]);

  if (!e) return <div className="main" style={{ color: "var(--muted)" }}>Loading dossier…</div>;

  const sd   = e.score_detail || { total_score: e.score, components: e.components, explanation: [] };
  const meta = e.metadata || {};

  return (
    <div className="shell">
      <aside className="rail">
        <Wordmark onClick={() => nav("/")} sub="Risk Console" height={22} />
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

        {/* ── Score breakdown + Radar ── */}
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Score breakdown</h3>
              <span className="eyebrow">weighted signals</span>
            </div>
            <div className="panel-body">
              <ComponentBars components={sd.components} />
            </div>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Signal radar</h3>
              <span className="eyebrow">5 dimensions</span>
            </div>
            <div className="panel-body">
              <RadarChart components={sd.components} size={210} />
            </div>
          </div>
        </div>

        {/* ── Network + Signal feed ── */}
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Linked entities</h3>
              <span className="eyebrow">1-hop network</span>
            </div>
            <div className="panel-body">
              <NetworkGraph graph={e.graph} focusId={e.id} onSelect={(nid) => nav(`/app/entity/${nid}`)} />
            </div>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Signal feed</h3>
              <span className="eyebrow">adverse media · tone</span>
            </div>
            <div className="panel-body">
              <SignalFeed events={e.events} />
            </div>
          </div>
        </div>

        {/* ── Tone timeline ── */}
        {e.events && e.events.length >= 2 && (
          <div className="panel" style={{ marginBottom: 18 }}>
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Media tone history</h3>
              <span className="eyebrow">negative → riskier</span>
            </div>
            <div className="panel-body">
              <ToneTimeline events={e.events} />
            </div>
          </div>
        )}

        {/* ── Top evidence ── */}
        {sd.explanation && sd.explanation.length > 0 && (
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Why this score</h3>
              <span className="eyebrow">top evidence</span>
            </div>
            <div className="panel-body">
              {sd.explanation.map((x, i) => (
                <div className="feed-row" key={i}>
                  <span className="feed-tone" style={{ color: riskColor(Math.max(0, -(x.tone ?? 0) * 10)) }}>
                    {x.tone == null ? "—" : x.tone.toFixed(1)}
                  </span>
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
