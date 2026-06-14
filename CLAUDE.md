# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Veld — a counterparty and operational risk scoring platform for South African enterprises. It fuses four signals (sanctions/PEP, adverse media, trade concentration, loadshedding exposure) into a 0–100 composite score with an auditable evidence trail.

## Commands

### Database
```bash
cp .env.example .env
docker compose up -d db        # Postgres 16 + PostGIS; auto-runs migrations/001_init.sql
```

### Backend (run from `backend/`)
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m scripts.seed                          # load demo dataset
uvicorn app.main:app --reload --port 8000       # API at :8000, docs at /docs
```

### Frontend (run from `frontend/`)
```bash
npm install
npm run dev     # dev server at :5173; proxies /api → localhost:8000
npm run build   # static build (works offline via seed.js fallback)
```

### Tests
```bash
cd backend && python -m pytest -q     # 20 unit tests: scoring, GDELT parser, resolver
```

### Live ingestion (optional, from `backend/`)
```bash
python -m scripts.run_ingest gdelt              # no key required
python -m scripts.run_ingest eskomsepush        # needs ESKOMSEPUSH_TOKEN
python -m scripts.run_ingest comtrade 2023 M    # needs COMTRADE_KEY
```

## Architecture

### Data flow
Raw polled data → `raw_documents` table → entity resolution (`observations` → `entities`) → risk scoring (`risk_scores`) → FastAPI routes → React frontend.

### Backend (`backend/app/`)

- **`ingest/`** — one module per source (`gdelt.py`, `comtrade.py`, `eskomsepush.py`, `opensanctions.py`), all extending `base.py` (rate-limit, retry, dedupe via `payload_hash`). SA FIPS code is `SF` for GDELT; UN Comtrade reporter code is `710`.
- **`resolve/resolver.py`** — fuzzy entity resolution: normalise names, block on cheap keys, score with sequence similarity. The `observations` table accumulates raw name sightings; resolver collapses them into canonical `entities`. Splink upgrade path is documented in README but not yet wired.
- **`scoring/model.py`** — pure numpy functions, no DB access, fully unit-tested. Weights: sanctions 35%, media 25%, trade 20%, ops (loadshedding) 10%, network bleed 10%. Each component normalises to 0–100 before the weighted sum.
- **`scoring/runner.py`** — assembles inputs from DB and calls the model; persists `total_score`, component breakdown, and `explanation` (top evidence) to `risk_scores`.
- **`api/routes.py`** — FastAPI router mounted at `/api`: `GET /search`, `/entities`, `/entities/{id}`, `/map`, `/graph`.

### Key model details
- Score bands: `<25` low · `<50` moderate · `<75` elevated · `≥75` critical.
- `risk_scores.explanation` stores the top contributing evidence — this is intentional (compliance buyers need the "why").
- Geometry is maintained DB-side via PostGIS trigger; the ORM exposes plain `lat`/`lon` on `Entity` and `Event`.

### Frontend (`frontend/src/`)

- **`api.js`** — all backend calls with a 2.5 s timeout. Every function catches errors and falls back to `lib/seed.js` demo data, making the site functional as a pure static build.
- **`lib/risk.js`** — canonical colour scale for risk scores; import from here, don't define colours inline.
- **`lib/seed.js`** — bundled demo dataset. Used when the API is unreachable.
- **`pages/`** — `Landing`, `Dashboard`, `EntityDetail`, `CurrencyPage`.
- **`components/`** — `RiskArc` (signature circular gauge), `NetworkGraph` (d3-force), `RiskMap` (react-leaflet), `SignalFeed`, `ComponentBars`, `CurrencyTracker`, `Reveal` (scroll animation), `GradientBlob`.

### Environment variables
Defined in `.env` (copy from `.env.example`):
- `DATABASE_URL` — psycopg3 connection string
- `CORS_ORIGINS` — comma-separated allowed origins
- `COMTRADE_KEY`, `ESKOMSEPUSH_TOKEN`, `OPENSANCTIONS_KEY`, `OPENSANCTIONS_BASE`
- `VITE_API_BASE` — defaults to `/api` (uses Vite proxy in dev)

### OpenSanctions note
Free tier is non-commercial only. Self-hosted `yente` (commented out in `docker-compose.yml`) requires a bulk-data licence for any paying customer. Set `OPENSANCTIONS_BASE=http://localhost:8001` to use it.
