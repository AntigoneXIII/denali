import { useEffect, useState } from "react";
import { search } from "../api";
import { riskColor } from "../lib/risk";

export default function SearchBar({ onSelect }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    let active = true;
    const t = setTimeout(async () => {
      const r = await search(q);
      if (active) setResults(r);
    }, 180);
    return () => { active = false; clearTimeout(t); };
  }, [q]);

  return (
    <div>
      <div className="search">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search counterparties…"
          aria-label="Search counterparties"
        />
      </div>
      <div style={{ marginTop: 10 }}>
        {results.map((e) => (
          <div className="list-item" key={e.id} onClick={() => onSelect(e.id)}>
            <span className="chip" style={{ background: riskColor(e.score) }}>
              {e.score == null ? "—" : Math.round(e.score)}
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <div className="nm" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.canonical_name}</div>
              <div className="meta">{(e.sector || "—")} · {e.country_iso2 || "ZA"}</div>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
