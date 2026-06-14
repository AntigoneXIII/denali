import { useNavigate } from "react-router-dom";
import Wordmark from "../components/Wordmark";
import GradientBlob from "../components/GradientBlob";
import Reveal from "../components/Reveal";
import { CurrencyMotif, FxBoard } from "../components/CurrencyTracker";
import LiveTicker from "../components/LiveTicker";
import SectorMatrix from "../components/SectorMatrix";
import { riskColor } from "../lib/risk";
import { DEMO_ENTITIES } from "../lib/seed";

const SIGNALS = [
  ["35%", "Sanctions / PEP", "OpenSanctions screening plus proximity to flagged entities across the ownership graph."],
  ["25%", "Adverse media", "GDELT tone and volume spikes across South African news, scored as velocity not just count."],
  ["20%", "Trade concentration", "UN Comtrade partner dependence and exposure to price-volatile commodities."],
  ["10%", "Loadshedding ops", "EskomSePush stage weighted by each sector's electricity-sensitivity."],
  ["10%", "Network bleed", "Risk inherited from the counterparties a company is connected to."],
];

const BANDS = [
  ["Low",      "0–24",   12],
  ["Moderate", "25–49",  40],
  ["Elevated", "50–74",  65],
  ["Critical", "75–100", 90],
];

export default function Landing() {
  const nav = useNavigate();
  return (
    <>
      <nav className="nav">
        <div className="container nav-inner">
          <Wordmark onClick={() => nav("/")} />
          <button className="btn sm" onClick={() => nav("/app")}>Open console</button>
        </div>
      </nav>

      {/* ── hero ── */}
      <header className="hero">
        <GradientBlob className="hero-blob" />
        <div className="container hero-content">
          <Reveal>
            <div className="eyebrow" style={{ marginBottom: 22 }}>Counterparty &amp; currency risk · South Africa</div>
          </Reveal>
          <Reveal delay={80}>
            <h1>Know who you're<br />dealing with.</h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="hero-lead">
              One score for any South African company and its suppliers — sanctions,
              adverse media, trade concentration, and loadshedding, fused into a single
              auditable read.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <div className="hero-cta">
              <button className="btn" onClick={() => nav("/app")}>Explore the console</button>
              <button className="btn ghost" onClick={() => nav("/app/entity/3")}>See a sample dossier</button>
            </div>
          </Reveal>
        </div>
      </header>

      {/* ── live intel ticker ── */}
      <section className="section" style={{ paddingTop: 0, paddingBottom: "clamp(52px, 8vw, 100px)" }}>
        <div className="container">
          <Reveal><div className="eyebrow section-eyebrow">Live intelligence</div></Reveal>
          <Reveal delay={60}>
            <h2 className="section-title" style={{ marginBottom: 32 }}>Signals, as they land.</h2>
          </Reveal>
          <Reveal delay={120}>
            <LiveTicker />
          </Reveal>
        </div>
      </section>

      {/* ── what it sees ── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><div className="eyebrow section-eyebrow">What Denali sees</div></Reveal>
          <Reveal delay={60}>
            <h2 className="section-title">Five signals, one number.</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="section-lead">
              Each signal is normalised to 0–100, weighted, and combined. Every score
              carries the evidence behind it — because a number nobody can interrogate is
              useless in compliance.
            </p>
          </Reveal>
          <div className="cards" style={{ marginTop: 44 }}>
            {SIGNALS.map(([w, t, d], i) => (
              <Reveal key={t} delay={i * 80}>
                <div className="card">
                  <div className="card-weight">{w}</div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── sector risk matrix ── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><div className="eyebrow section-eyebrow">Risk distribution</div></Reveal>
          <Reveal delay={60}>
            <h2 className="section-title">See the whole portfolio.</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="section-lead">
              The sector matrix maps every monitored counterparty to a risk band at a glance —
              so compliance teams can triage before they drill.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <div className="panel" style={{ marginTop: 40 }}>
              <div className="panel-head">
                <h3 style={{ fontSize: 15 }}>Sector risk matrix</h3>
                <span className="eyebrow">demo portfolio · {DEMO_ENTITIES.length} entities</span>
              </div>
              <div className="panel-body">
                <SectorMatrix entities={DEMO_ENTITIES} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── the risk scale (signature) ── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal><div className="eyebrow section-eyebrow">The risk scale</div></Reveal>
          <Reveal delay={60}>
            <h2 className="section-title">Cool means clear. Hot means stop.</h2>
          </Reveal>
          <Reveal delay={120}>
            <div style={{ marginTop: 40 }}>
              <div className="scale-bar" />
              <div className="scale-labels"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
            </div>
          </Reveal>
          <div className="scale-grid">
            {BANDS.map(([label, range, v], i) => (
              <Reveal key={label} delay={i * 70}>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ height: 6, borderRadius: 3, background: riskColor(v), marginBottom: 14 }} />
                  <div style={{ fontFamily: "var(--display)", fontWeight: 700, fontSize: 18 }}>{label}</div>
                  <div className="mono" style={{ color: "var(--faint)", fontSize: 13 }}>{range}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── currency tracker ── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }} className="cur-split">
            <div>
              <Reveal><div className="eyebrow section-eyebrow">Currency tracker</div></Reveal>
              <Reveal delay={60}>
                <h2 className="section-title" style={{ maxWidth: "12ch" }}>The rand never sits still.</h2>
              </Reveal>
              <Reveal delay={120}>
                <p className="section-lead">
                  Live FX feeds the trade-concentration score: a counterparty earning in a
                  sliding currency, or importing in a strengthening one, carries risk that a
                  static screen misses. Denali tracks it and routes it into the number.
                </p>
              </Reveal>
              <Reveal delay={200}>
                <button className="btn" style={{ marginTop: 30 }} onClick={() => nav("/app/currency")}>Open the tracker</button>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <div className="panel" style={{ overflow: "hidden" }}>
                <div style={{ borderBottom: "1px solid var(--line)", overflow: "hidden" }}>
                  <CurrencyMotif />
                </div>
                <div className="panel-body">
                  <FxBoard />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── close ── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ textAlign: "center" }}>
          <Reveal>
            <h2 className="section-title" style={{ margin: "0 auto", maxWidth: "18ch", fontSize: "clamp(34px, 5vw, 64px)" }}>
              Open the console.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div style={{ marginTop: 32, display: "flex", gap: 14, justifyContent: "center" }}>
              <button className="btn" onClick={() => nav("/app")}>Get started</button>
            </div>
          </Reveal>
        </div>
        <div className="container">
          <footer className="site">
            Demo data shown. Sources: GDELT · UN Comtrade · OpenSanctions · EskomSePush. Not financial or legal advice.
          </footer>
        </div>
      </section>
    </>
  );
}
