// Demo dataset mirroring backend/scripts/seed.py. Used as a fallback when the
// API is unreachable, so the site works as a static demo (Vercel/Pages) too.

export const DEMO_ENTITIES = [
  { id: 3, canonical_name: "Acme Holdings (Pty) Ltd", sector: "mining", country_iso2: "ZA", lat: -25.667, lon: 27.242, score: 68.6, band: "elevated",
    metadata: { city: "Rustenburg" },
    components: { sanctions: 76.0, media: 82.0, trade: 68.2, ops: 42.5, network: 36.0 },
    explanation: [
      { title: "Acme board faces scrutiny amid widening probe", tone: -7.9, url: "#" },
      { title: "Regulator opens probe into Acme payments", tone: -6.8, url: "#" },
      { title: "Lenders review exposure to Acme Holdings", tone: -8.4, url: "#" },
    ] },
  { id: 8, canonical_name: "Kalahari Resources", sector: "mining", country_iso2: "ZA", lat: -27.452, lon: 23.432, score: 68.2, band: "elevated",
    metadata: { city: "Kuruman" },
    components: { sanctions: 100.0, media: 50.0, trade: 81.7, ops: 42.5, network: 0.0 },
    explanation: [
      { title: "Watchdog names Kalahari in sanctions screening", tone: -5.5, url: "#" },
      { title: "Kalahari Resources flagged in cross-border review", tone: -3.0, url: "#" },
    ] },
  { id: 7, canonical_name: "Highveld Steelworks", sector: "manufacturing", country_iso2: "ZA", lat: -25.873, lon: 29.234, score: 47.1, band: "moderate",
    metadata: { city: "eMalahleni" },
    components: { sanctions: 80.0, media: 12.0, trade: 67.9, ops: 67.5, network: 41.0 },
    explanation: [{ title: "Highveld Steel restarts furnace after outage", tone: -1.2, url: "#" }] },
  { id: 2, canonical_name: "Transnet SOC Ltd", sector: "logistics", country_iso2: "ZA", lat: -25.746, lon: 28.188, score: 38.4, band: "moderate",
    metadata: { city: "Pretoria" },
    components: { sanctions: 40.0, media: 0.0, trade: 39.5, ops: 32.5, network: 31.0 },
    explanation: [] },
  { id: 5, canonical_name: "Durban Port Logistics", sector: "logistics", country_iso2: "ZA", lat: -29.871, lon: 31.025, score: 32.1, band: "moderate",
    metadata: { city: "Durban" },
    components: { sanctions: 40.0, media: 6.0, trade: 34.5, ops: 32.5, network: 19.0 },
    explanation: [{ title: "Port congestion slows Durban container flow", tone: -2.0, url: "#" }] },
  { id: 1, canonical_name: "Sasol Limited", sector: "manufacturing", country_iso2: "ZA", lat: -26.107, lon: 28.056, score: 28.9, band: "moderate",
    metadata: { city: "Sandton" },
    components: { sanctions: 0.0, media: 0.0, trade: 49.4, ops: 45.0, network: 25.0 },
    explanation: [{ title: "Sasol reports steady quarterly output", tone: 1.5, url: "#" }] },
  { id: 4, canonical_name: "Cape Coastal Foods", sector: "agriculture", country_iso2: "ZA", lat: -33.925, lon: 18.424, score: 26.7, band: "moderate",
    metadata: { city: "Cape Town" },
    components: { sanctions: 0.0, media: 0.0, trade: 51.6, ops: 35.0, network: 0.0 },
    explanation: [] },
  { id: 6, canonical_name: "Tugela Capital Partners", sector: "financial", country_iso2: "ZA", lat: -26.105, lon: 28.053, score: 24.3, band: "low",
    metadata: { city: "Sandton" },
    components: { sanctions: 27.0, media: 0.0, trade: 29.0, ops: 9.0, network: 41.0 },
    explanation: [] },
  { id: 9, canonical_name: "Table Bay Telecom", sector: "telecoms", country_iso2: "ZA", lat: -33.918, lon: 18.423, score: 12.9, band: "low",
    metadata: { city: "Cape Town" },
    components: { sanctions: 0.0, media: 0.0, trade: 24.8, ops: 20.0, network: 0.0 },
    explanation: [] },
  { id: 10, canonical_name: "Umhlanga Software Co", sector: "software", country_iso2: "ZA", lat: -29.727, lon: 31.084, score: 5.0, band: "low",
    metadata: { city: "Umhlanga" },
    components: { sanctions: 0.0, media: 0.0, trade: 0.0, ops: 10.0, network: 0.0 },
    explanation: [] },
];

export const DEMO_EDGES = [
  { id: 1, src_entity: 3, dst_entity: 8, edge_type: "trades_with", weight: 0.9 },
  { id: 2, src_entity: 3, dst_entity: 7, edge_type: "owns", weight: 0.7 },
  { id: 3, src_entity: 2, dst_entity: 5, edge_type: "trades_with", weight: 0.8 },
  { id: 4, src_entity: 6, dst_entity: 3, edge_type: "owns", weight: 0.4 },
  { id: 5, src_entity: 7, dst_entity: 1, edge_type: "trades_with", weight: 0.5 },
  { id: 6, src_entity: 5, dst_entity: 4, edge_type: "trades_with", weight: 0.6 },
];

const DAY = 86400000;
const now = Date.now();
export const DEMO_EVENTS = {
  3: [
    { id: 1, event_type: "media", occurred_at: new Date(now - 1 * DAY).toISOString(), tone: -8.4, title: "Lenders review exposure to Acme Holdings", url: "#" },
    { id: 2, event_type: "media", occurred_at: new Date(now - 3 * DAY).toISOString(), tone: -7.9, title: "Acme board faces scrutiny amid widening probe", url: "#" },
    { id: 3, event_type: "media", occurred_at: new Date(now - 7 * DAY).toISOString(), tone: -6.8, title: "Regulator opens probe into Acme payments", url: "#" },
    { id: 4, event_type: "media", occurred_at: new Date(now - 14 * DAY).toISOString(), tone: -4.5, title: "Questions raised over Acme supplier contracts", url: "#" },
    { id: 5, event_type: "media", occurred_at: new Date(now - 30 * DAY).toISOString(), tone: -2.1, title: "Acme Holdings expands platinum output", url: "#" },
  ],
};

export function demoEntity(id) {
  const e = DEMO_ENTITIES.find((x) => x.id === Number(id));
  if (!e) return null;
  const nodeIds = new Set([e.id]);
  const edges = DEMO_EDGES.filter((g) => g.src_entity === e.id || g.dst_entity === e.id);
  edges.forEach((g) => { nodeIds.add(g.src_entity); nodeIds.add(g.dst_entity); });
  const nodes = [...nodeIds].map((nid) => {
    const n = DEMO_ENTITIES.find((x) => x.id === nid);
    return { id: nid, name: n?.canonical_name || `#${nid}`, score: n?.score ?? null, band: n?.band };
  });
  return {
    ...e,
    score_detail: { total_score: e.score, band: e.band, components: e.components, explanation: e.explanation, scored_at: new Date().toISOString() },
    events: DEMO_EVENTS[e.id] || [],
    graph: { nodes, edges },
  };
}
