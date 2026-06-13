import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import { riskColor } from "../lib/risk";

// Entities plotted across SA; marker colour and radius encode risk.
export default function RiskMap({ points, onSelect, height = 320 }) {
  const center = [-29.0, 25.0]; // roughly central SA
  return (
    <div style={{ height, borderRadius: 10, overflow: "hidden", border: "1px solid var(--line)" }}>
      <MapContainer center={center} zoom={5} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />
        {(points || []).filter((p) => p.lat != null).map((p) => (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lon]}
            radius={8 + (p.score || 0) / 12}
            pathOptions={{ color: riskColor(p.score), fillColor: riskColor(p.score), fillOpacity: 0.55, weight: 1.5 }}
            eventHandlers={{ click: () => onSelect && onSelect(p.id) }}
          >
            <Tooltip>
              <strong>{p.canonical_name}</strong>
              <br />
              risk {p.score == null ? "—" : Math.round(p.score)} · {p.sector}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
