// API client. Tries the live backend; falls back to the bundled demo dataset
// so the site renders even with no server (useful for a static deploy).
import { DEMO_ENTITIES, demoEntity } from "./lib/seed";

const BASE = import.meta.env.VITE_API_BASE || "/api";

async function tryFetch(path) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2500);
  try {
    const r = await fetch(`${BASE}${path}`, { signal: ctrl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

export async function listEntities() {
  try {
    return await tryFetch("/entities?limit=100");
  } catch {
    return [...DEMO_ENTITIES].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  }
}

export async function search(q) {
  try {
    return await tryFetch(`/search?q=${encodeURIComponent(q)}`);
  } catch {
    const ql = q.toLowerCase();
    return DEMO_ENTITIES.filter((e) => e.canonical_name.toLowerCase().includes(ql));
  }
}

export async function getEntity(id) {
  try {
    return await tryFetch(`/entities/${id}`);
  } catch {
    return demoEntity(id);
  }
}

export async function mapPoints() {
  try {
    return await tryFetch("/map");
  } catch {
    return DEMO_ENTITIES.filter((e) => e.lat != null);
  }
}

export async function isLive() {
  try {
    await tryFetch("/../health");
    return true;
  } catch {
    return false;
  }
}
