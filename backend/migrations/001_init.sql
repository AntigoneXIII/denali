-- SA Risk Intelligence — initial schema (Postgres 16 + PostGIS)
-- Run: psql "$DATABASE_URL" -f migrations/001_init.sql

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ── Raw landing zone. Never mutate; reprocess from here. ──────────────────
CREATE TABLE IF NOT EXISTS raw_documents (
    id           BIGSERIAL PRIMARY KEY,
    source       TEXT NOT NULL,
    source_url   TEXT,
    fetched_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    payload      JSONB NOT NULL,
    payload_hash TEXT NOT NULL,
    UNIQUE (source, payload_hash)
);

-- ── Canonical resolved entities ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS entities (
    id             BIGSERIAL PRIMARY KEY,
    entity_type    TEXT NOT NULL,          -- company | person | place | country | commodity
    canonical_name TEXT NOT NULL,
    wikidata_id    TEXT,
    country_iso2   TEXT,
    lat            DOUBLE PRECISION,        -- exposed to the API directly
    lon            DOUBLE PRECISION,
    geom           GEOGRAPHY(POINT, 4326),  -- maintained by trigger for spatial queries
    sector         TEXT,
    metadata       JSONB NOT NULL DEFAULT '{}',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_entities_name_trgm ON entities USING gin (canonical_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_entities_geom ON entities USING gist (geom);

-- Keep geom in sync with lat/lon so the API can write plain coordinates.
CREATE OR REPLACE FUNCTION sync_entity_geom() RETURNS trigger AS $$
BEGIN
    IF NEW.lat IS NOT NULL AND NEW.lon IS NOT NULL THEN
        NEW.geom := ST_SetSRID(ST_MakePoint(NEW.lon, NEW.lat), 4326)::geography;
    END IF;
    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_entity_geom ON entities;
CREATE TRIGGER trg_entity_geom BEFORE INSERT OR UPDATE ON entities
    FOR EACH ROW EXECUTE FUNCTION sync_entity_geom();

-- ── Raw mentions, pre-resolution. Splink links these → entities. ──────────
CREATE TABLE IF NOT EXISTS observations (
    id                 BIGSERIAL PRIMARY KEY,
    raw_doc_id         BIGINT REFERENCES raw_documents(id),
    source             TEXT NOT NULL,
    observed_name      TEXT NOT NULL,
    observed_type      TEXT,
    attributes         JSONB NOT NULL DEFAULT '{}',
    resolved_entity_id BIGINT REFERENCES entities(id),
    observed_at        TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_obs_resolved ON observations (resolved_entity_id);
CREATE INDEX IF NOT EXISTS idx_obs_name_trgm ON observations USING gin (observed_name gin_trgm_ops);

-- ── Time-series signal events ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
    id           BIGSERIAL PRIMARY KEY,
    entity_id    BIGINT REFERENCES entities(id),
    event_type   TEXT NOT NULL,           -- media | loadshedding | trade | sanction_hit
    occurred_at  TIMESTAMPTZ NOT NULL,
    lat          DOUBLE PRECISION,
    lon          DOUBLE PRECISION,
    tone         REAL,
    magnitude    REAL,
    title        TEXT,
    url          TEXT,
    attributes   JSONB NOT NULL DEFAULT '{}',
    raw_doc_id   BIGINT REFERENCES raw_documents(id)
);
CREATE INDEX IF NOT EXISTS idx_events_entity_time ON events (entity_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_type_time ON events (event_type, occurred_at DESC);

-- ── Relationship graph ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS edges (
    id           BIGSERIAL PRIMARY KEY,
    src_entity   BIGINT NOT NULL REFERENCES entities(id),
    dst_entity   BIGINT NOT NULL REFERENCES entities(id),
    edge_type    TEXT NOT NULL,           -- trades_with | director_of | owns | mentioned_with | same_address
    weight       REAL DEFAULT 1.0,
    attributes   JSONB NOT NULL DEFAULT '{}',
    UNIQUE (src_entity, dst_entity, edge_type)
);
CREATE INDEX IF NOT EXISTS idx_edges_src ON edges (src_entity);
CREATE INDEX IF NOT EXISTS idx_edges_dst ON edges (dst_entity);

-- ── Computed scores (history retained for trend lines) ────────────────────
CREATE TABLE IF NOT EXISTS risk_scores (
    id            BIGSERIAL PRIMARY KEY,
    entity_id     BIGINT NOT NULL REFERENCES entities(id),
    scored_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    total_score   REAL NOT NULL,
    components    JSONB NOT NULL,
    explanation   JSONB NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS idx_scores_entity_time ON risk_scores (entity_id, scored_at DESC);

-- Convenience view: latest score per entity.
CREATE OR REPLACE VIEW latest_scores AS
SELECT DISTINCT ON (entity_id) entity_id, scored_at, total_score, components, explanation
FROM risk_scores
ORDER BY entity_id, scored_at DESC;
