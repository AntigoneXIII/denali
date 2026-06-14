import { useNavigate } from "react-router-dom";
import { CurrencyMotif, FxBoard, CurrencyExposure } from "../components/CurrencyTracker";

export default function CurrencyPage() {
  const nav = useNavigate();
  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand" style={{ cursor: "pointer" }} onClick={() => nav("/")}>
          <div className="brand-mark" />
          <div>
            <div className="brand-name">denali</div>
            <div className="brand-sub">Currency</div>
          </div>
        </div>
        <button className="btn ghost sm" style={{ width: "100%" }} onClick={() => nav("/app")}>← Back to console</button>
        <hr className="divider" />
        <p style={{ color: "var(--muted)", fontSize: 13 }}>
          FX volatility feeds the trade-concentration component. Rates shown are demo data —
          wire a live feed to drive scoring.
        </p>
      </aside>

      <main className="main">
        <div className="eyebrow" style={{ marginBottom: 8 }}>Currency tracker</div>
        <h1 style={{ fontSize: 30, marginBottom: 24 }}>Rand exchange rates</h1>

        <div className="grid-2">
          <div className="panel" style={{ overflow: "hidden" }}>
            <div style={{ borderBottom: "1px solid var(--line)", overflow: "hidden" }}><CurrencyMotif /></div>
            <div className="panel-body"><FxBoard /></div>
          </div>
          <div className="panel">
            <div className="panel-head"><h3 style={{ fontSize: 15 }}>Counterparty FX exposure</h3><span className="eyebrow">linked</span></div>
            <div className="panel-body"><CurrencyExposure onSelect={(id) => nav(`/app/entity/${id}`)} /></div>
          </div>
        </div>
      </main>
    </div>
  );
}
