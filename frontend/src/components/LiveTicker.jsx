import { useEffect, useState } from "react";
import { riskColor } from "../lib/risk";

const FEED = [
  { type: "SANC",  entity: "Kalahari Resources",     msg: "Direct hit — OpenSanctions confidence 0.91",           score: 100 },
  { type: "MEDIA", entity: "Acme Holdings (Pty)",     msg: "Tone spike GDELT −8.4  σ+3.1  velocity confirmed",     score: 76  },
  { type: "FX",    entity: "ZAR/USD",                 msg: "−0.34% intraday · below 30d avg · spread widening",    score: 44  },
  { type: "OPS",   entity: "Highveld Steelworks",     msg: "Stage 4 loadshedding · sector sensitivity 0.90",       score: 67  },
  { type: "TRADE", entity: "Cape Coastal Foods",      msg: "Partner HHI 0.74 · single-country concentration",      score: 53  },
  { type: "NET",   entity: "Tugela Capital",          msg: "1-hop to elevated node · 24pt network bleed",          score: 24  },
  { type: "MEDIA", entity: "Transnet SOC Ltd",        msg: "Volume baseline stable · no spike flagged",            score: 38  },
  { type: "FX",    entity: "ZAR/EUR",                 msg: "+0.12% rand recovery · commodity export data",         score: 28  },
  { type: "TRADE", entity: "Sasol Limited",           msg: "Brent −1.8% · volatile commodity exposure 49%",        score: 49  },
  { type: "SANC",  entity: "Durban Port Logistics",   msg: "PEP proximity 2-hop · 40pt network bleed applied",    score: 32  },
];

const TYPE_COLORS = {
  MEDIA: "#ffc24b",
  SANC:  "#f5320a",
  FX:    "#3fbfa6",
  OPS:   "#ff7a1a",
  TRADE: "#a78bfa",
  NET:   "#60a5fa",
};

function nowOffset(secs) {
  const d = new Date(Date.now() - secs * 1000);
  return d.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function LiveTicker() {
  const [count, setCount] = useState(4);
  const [blink, setBlink]   = useState(true);

  useEffect(() => {
    const b = setInterval(() => setBlink(v => !v), 530);
    const t = setInterval(() => setCount(c => (c >= FEED.length ? 2 : c + 1)), 2500);
    return () => { clearInterval(b); clearInterval(t); };
  }, []);

  const rows = FEED.slice(0, count).map((r, i) => ({ ...r, ts: nowOffset(i * 73) }));

  return (
    <div className="ticker-wrap">
      <div className="ticker-bar">
        <span className="ticker-dots">
          <span style={{ background: "#ff5f56" }} />
          <span style={{ background: "#ffbd2e" }} />
          <span style={{ background: "#27c93f" }} />
        </span>
        <span className="ticker-title">DENALI · LIVE INTEL STREAM</span>
        <span className="ticker-live" style={{ opacity: blink ? 1 : 0.28 }}>● LIVE</span>
      </div>
      <div className="ticker-body">
        {rows.map((r, i) => (
          <div
            key={`${r.entity}-${i}`}
            className="ticker-row"
            style={{
              animation: i === 0 ? "tickerSlideIn 0.35s cubic-bezier(0.16,1,0.3,1) both" : "none",
              opacity: Math.max(0.28, 1 - i * 0.12),
            }}
          >
            <span className="ticker-ts">{r.ts}</span>
            <span className="ticker-type" style={{ color: TYPE_COLORS[r.type] }}>{r.type}</span>
            <span className="ticker-entity">{r.entity}</span>
            <span className="ticker-msg">{r.msg}</span>
            <span className="ticker-score" style={{ color: riskColor(r.score) }}>{r.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
