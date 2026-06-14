import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Wordmark from "../components/Wordmark";
import { listEntities, mapPoints } from "../api";
import { riskColor, band } from "../lib/risk";
import SearchBar from "../components/SearchBar";
import RiskMap from "../components/RiskMap";
import RiskHistogram from "../components/RiskHistogram";
import SectorMatrix from "../components/SectorMatrix";
import CountUp from "../components/CountUp";

function Rail({ nav, entities }) {
  const top = entities.slice(0, 6);
  return (
    <aside className="rail">
      <Wordmark onClick={() => nav("/")} sub="Risk Console" height={22} />
      <SearchBar onSelect={(id) => nav(`/app/entity/${id}`)} />
      <button className="btn ghost sm" style={{ width: "100%", marginTop: 12 }} onClick={() => nav("/app/currency")}>
        Currency tracker →
      </button>
      <hr className="divider" />
      <div className="eyebrow" style={{ marginBottom: 10 }}>Highest risk</div>
      {top.map((e) => (
        <div className="list-item" key={e.id} onClick={() => nav(`/app/entity/${e.id}`)}>
          <span className="chip" style={{ background: riskColor(e.score) }}>{Math.round(e.score ?? 0)}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <div className="nm" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.canonical_name}</div>
            <div className="meta">{e.sector}</div>
          </span>
        </div>
      ))}
    </aside>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const [entities, setEntities] = useState([]);
  const [points,   setPoints]   = useState([]);

  useEffect(() => {
    listEntities().then(setEntities);
    mapPoints().then(setPoints);
  }, []);

  const critical = entities.filter(e => (e.score ?? 0) >= 75).length;
  const elevated = entities.filter(e => (e.score ?? 0) >= 50 && (e.score ?? 0) < 75).length;
  const avg = entities.length
    ? entities.reduce((a, e) => a + (e.score ?? 0), 0) / entities.length
    : 0;
  const coverage = entities.length;

  return (
    <div className="shell">
      <Rail nav={nav} entities={entities} />
      <main className="main">
        <div className="eyebrow" style={{ marginBottom: 8 }}>Portfolio overview</div>
        <h1 style={{ fontSize: 30, marginBottom: 24 }}>Counterparty risk monitor</h1>

        {/* ── KPI row ── */}
        <div className="grid-4" style={{ marginBottom: 18 }}>
          <div className="panel" style={{ padding: 18 }}>
            <div className="kpi">
              <div className="v" style={{ color: riskColor(avg) }}>
                <CountUp to={avg} decimals={1} />
              </div>
              <div className="l">Mean risk score</div>
            </div>
          </div>
          <div className="panel" style={{ padding: 18 }}>
            <div className="kpi">
              <div className="v" style={{ color: "var(--risk-crit)" }}>
                <CountUp to={critical} />
              </div>
              <div className="l">Critical counterparties</div>
            </div>
          </div>
          <div className="panel" style={{ padding: 18 }}>
            <div className="kpi">
              <div className="v" style={{ color: "var(--risk-elev)" }}>
                <CountUp to={elevated} />
              </div>
              <div className="l">Elevated counterparties</div>
            </div>
          </div>
          <div className="panel" style={{ padding: 18 }}>
            <div className="kpi">
              <div className="v" style={{ color: "var(--muted)" }}>
                <CountUp to={coverage} />
              </div>
              <div className="l">Entities monitored</div>
            </div>
            <div style={{ marginTop: 10 }}>
              <RiskHistogram entities={entities} />
            </div>
          </div>
        </div>

        {/* ── Map + Entity list ── */}
        <div className="grid-2" style={{ marginBottom: 18 }}>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>Geographic exposure</h3>
              <span className="eyebrow">{points.length} sites</span>
            </div>
            <div className="panel-body">
              <RiskMap points={points} onSelect={(id) => nav(`/app/entity/${id}`)} />
            </div>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3 style={{ fontSize: 15 }}>All counterparties</h3>
              <span className="eyebrow">ranked by risk</span>
            </div>
            <div className="panel-body" style={{ maxHeight: 360, overflowY: "auto" }}>
              {entities.map((e) => (
                <div className="list-item" key={e.id} onClick={() => nav(`/app/entity/${e.id}`)}>
                  <span className="chip" style={{ background: riskColor(e.score) }}>{Math.round(e.score ?? 0)}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <div className="nm">{e.canonical_name}</div>
                    <div className="meta">{e.sector} · {band(e.score)}</div>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sector risk matrix ── */}
        <div className="panel">
          <div className="panel-head">
            <h3 style={{ fontSize: 15 }}>Sector risk matrix</h3>
            <span className="eyebrow">entities per band</span>
          </div>
          <div className="panel-body">
            <SectorMatrix entities={entities} />
          </div>
        </div>
      </main>
    </div>
  );
}
