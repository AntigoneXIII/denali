import { useNavigate } from "react-router-dom";
import RiskArc from "../components/RiskArc";

const SCALE = [
  { label: "Low", v: 12, range: "0–24" },
  { label: "Moderate", v: 40, range: "25–49" },
  { label: "Elevated", v: 65, range: "50–74" },
  { label: "Critical", v: 90, range: "75–100" },
];

import { riskColor } from "../lib/risk";

export default function Landing() {
  const nav = useNavigate();
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 0" }}>
        <div className="brand">
          <div className="brand-mark" />
          <div>
            <div className="brand-name">Veld</div>
            <div className="brand-sub">SA Risk Intelligence</div>
          </div>
        </div>
        <button className="btn" onClick={() => nav("/app")}>Open console</button>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 40, alignItems: "center", padding: "40px 0 56px" }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 18 }}>Counterparty &amp; operational risk · South Africa</div>
          <h1 style={{ fontSize: 52, lineHeight: 1.04, marginBottom: 20 }}>
            Know who you're<br />dealing with.
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 17, maxWidth: 480, marginBottom: 28 }}>
            One score for any SA company and its suppliers — fusing sanctions screening,
            adverse-media velocity, trade-concentration, and loadshedding exposure into a
            single, auditable risk read.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn" onClick={() => nav("/app")}>Explore the console</button>
            <button className="btn ghost" onClick={() => nav("/app/entity/3")}>See a sample dossier</button>
          </div>
        </div>
        <div className="panel" style={{ padding: 24 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Live sample · Acme Holdings</div>
          <RiskArc score={68.6} />
          <div className="mono" style={{ textAlign: "center", color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
            Rustenburg · mining · ZA
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 60 }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>The risk scale</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          {SCALE.map((s) => (
            <div className="panel" key={s.label} style={{ padding: 18 }}>
              <div style={{ height: 6, borderRadius: 3, background: riskColor(s.v), marginBottom: 12 }} />
              <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: 17 }}>{s.label}</div>
              <div className="mono" style={{ color: "var(--faint)", fontSize: 12 }}>{s.range}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ paddingBottom: 80 }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>What goes into a score</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
          {[
            ["Sanctions / PEP", "OpenSanctions screening + network proximity to flagged entities", "35%"],
            ["Adverse media", "GDELT tone & volume spikes across SA news", "25%"],
            ["Trade concentration", "UN Comtrade partner dependence & volatile commodities", "20%"],
            ["Loadshedding ops", "EskomSePush stage × sector electricity-sensitivity", "10%"],
            ["Network bleed", "Risk inherited from connected counterparties", "10%"],
          ].map(([t, d, w]) => (
            <div className="panel" key={t} style={{ padding: 16 }}>
              <div className="mono" style={{ color: "var(--signal)", fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{w}</div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{t}</div>
              <div style={{ color: "var(--muted)", fontSize: 12.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: "1px solid var(--line)", padding: "22px 0", color: "var(--faint)", fontSize: 12, fontFamily: "var(--mono)" }}>
        Demo data shown. Sources: GDELT · UN Comtrade · OpenSanctions · EskomSePush. Not financial or legal advice.
      </footer>
    </div>
  );
}
