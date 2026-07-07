# Veld — SA Risk Intelligence

A counterparty & operational risk layer for South African enterprises. Give it
a company and it returns a 0–100 risk score with an auditable evidence trail,
fusing four signals that no offshore tool bothers to combine for the SA market:

| Signal | Weight | Source |
|---|---|---|
| Sanctions / PEP exposure | 35% | OpenSanctions (match + network proximity) |
| Adverse-media velocity | 25% | GDELT DOC 2.0 (tone & volume spikes) |
| Trade concentration | 20% | UN Comtrade (partner HHI + volatile commodities) |
| Loadshedding ops exposure | 10% | EskomSePush (stage × sector sensitivity) |
| Network bleed | 10% | internal entity graph |

The moat is **entity resolution + the SADC-specific blend + the scoring model**,
not the raw feeds. Anyone can hit GDELT; the value is linking a resolved entity
to a defensible, explainable score.

> **Not financial or legal advice.** Scores are a screening aid, not a verdict.

## Stack

- **Backend** — Python 3.11+, FastAPI, SQLAlchemy 2, Postgres 16 + PostGIS
- **Frontend** — React 18, Vite, react-leaflet, d3-force
- **Ingestion** — rate-limited pollers per source, raw landing zone → resolved entities → scores

```
backend/
  app/
    ingest/     gdelt · comtrade · eskomsepush · opensanctions  (+ base: rate-limit, retry, dedupe)
    resolve/    entity resolution (fuzzy now, Splink upgrade path)
    scoring/    model.py (pure, tested) + runner.py (assembles DB inputs)
    api/        FastAPI routes: search, entities, map, graph
  migrations/   001_init.sql  (schema + PostGIS geom trigger)
  scripts/      seed.py (demo data) · run_ingest.py (live pulls)
  tests/        20 unit tests over scoring, parser, resolver
frontend/
  src/
    components/ RiskArc (signature gauge) · NetworkGraph · RiskMap · ...
    pages/      Landing · Dashboard · EntityDetail
    lib/risk.js the semantic risk colour scale used everywhere
```

## Quickstart

### 1. Database

```bash
cp .env.example .env          # adjust if needed
docker compose up -d db       # Postgres+PostGIS; runs migrations/001_init.sql on first boot
```

If you run Postgres yourself instead, apply the schema manually:

```bash
psql "$DATABASE_URL" -f backend/migrations/001_init.sql
```

### 2. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m scripts.seed                          # load the demo dataset
uvicorn app.main:app --reload --port 8000       # API on :8000
```

Check `http://localhost:8000/health` and `http://localhost:8000/docs`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                                      # site on :5173
```

The frontend talks to the API via the Vite proxy. **It also ships a demo
dataset** (`src/lib/seed.js`) and falls back to it if the API is unreachable —
so the site renders even as a static build (handy for a Vercel/Pages deploy of
just the `frontend/` folder).

### 4. Live ingestion (optional)

```bash
cd backend
python -m scripts.run_ingest gdelt              # adverse media (no key needed)
python -m scripts.run_ingest opensanctions      # screening matches (free/non-commercial)
python -m scripts.run_ingest eskomsepush        # needs ESKOMSEPUSH_TOKEN
python -m scripts.run_ingest comtrade 2023 M    # needs COMTRADE_KEY
python -m scripts.run_ingest score              # recompute risk_scores from latest signals
python -m scripts.run_ingest full 2023 M        # run full pipeline, skipping key-gated sources
```

## The scoring model

`app/scoring/model.py` holds pure, dependency-light functions (numpy only),
unit-tested in isolation. Each component normalises to 0–100, then a weighted
sum produces the composite. Every score persists its component breakdown **and**
the top contributing evidence (`risk_scores.explanation`) — a black-box score is
unsellable to compliance buyers, who are paying for the "why".

Bands: `<25` low · `<50` moderate · `<75` elevated · `≥75` critical.

## Entity resolution

The highest-value component. v1 ships a transparent fuzzy matcher
(`app/resolve/resolver.py`): normalise names (strip Pty/Ltd/Holdings), block on
cheap keys, score with sequence similarity. The upgrade path is **Splink**
(probabilistic record linkage) — train on the `observations` table with
comparisons on name (Jaro-Winkler), registration number (exact), address
(token), country (exact), then collapse predicted clusters into canonical
entities. Wire it into `resolve_with_splink()` when you have enough observations.

## Data sourcing notes

- **GDELT** — free, no key. SA FIPS country code is `SF`. Self-throttle ~1 req/s.
- **UN Comtrade** — new endpoint `comtradeapi.un.org`; free tier 500 calls/day, 100k records/call. SA reporter code `710`.
- **EskomSePush** — free tier ~50 calls/day, so geocode entities to areas once and model from the national stage rather than polling live.
- **OpenSanctions** — match contract is identical hosted vs self-hosted, so code doesn't change between trial and production.

## Legal — read before selling

- **OpenSanctions** is free for non-commercial use only. A paid bulk-data licence (self-hosted `yente`) is required before the first paying customer.
- **POPIA** applies the moment you store personal data (directors, PEPs, named individuals). Appoint an information officer, document a lawful basis, and design retention/deletion in from the start.
- **OpenCorporates** and several other sources restrict redistribution — verify each ToS before exposing their data in a paid product.
- The MIT licence covers the code only, not the data. See `LICENSE`.

## Tests

```bash
cd backend && python -m pytest -q     # 20 tests: scoring, GDELT parser, resolver
```
