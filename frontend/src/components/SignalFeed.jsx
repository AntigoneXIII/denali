import { riskColor } from "../lib/risk";

function toneColor(tone) {
  if (tone == null) return "var(--muted)";
  // map tone -10..+5 onto risk scale (more negative = higher risk hue)
  const risk = Math.max(0, Math.min(100, -tone * 10));
  return riskColor(risk);
}

export default function SignalFeed({ events }) {
  if (!events || events.length === 0) {
    return <div style={{ color: "var(--muted)", fontSize: 13 }}>No media signals on file. Run the GDELT ingestor to populate.</div>;
  }
  return (
    <div>
      {events.map((e) => (
        <div className="feed-row" key={e.id}>
          <span className="feed-date">{new Date(e.occurred_at).toLocaleDateString("en-ZA", { day: "2-digit", month: "short" })}</span>
          <span style={{ fontSize: 13.5 }}>
            {e.url && e.url !== "#" ? <a href={e.url} target="_blank" rel="noreferrer">{e.title}</a> : e.title}
          </span>
          <span className="feed-tone" style={{ color: toneColor(e.tone) }}>
            {e.tone == null ? "—" : e.tone.toFixed(1)}
          </span>
        </div>
      ))}
    </div>
  );
}
