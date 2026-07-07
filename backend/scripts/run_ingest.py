"""Run live ingestion for tracked entities.

Usage:
  python -m scripts.run_ingest gdelt
  python -m scripts.run_ingest opensanctions
  python -m scripts.run_ingest eskomsepush
  python -m scripts.run_ingest comtrade 2023 M
  python -m scripts.run_ingest score [stage]
  python -m scripts.run_ingest full 2023 M

Requires the relevant keys in the environment. GDELT needs no key.
"""
from __future__ import annotations

import sys
from datetime import timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.db import SessionLocal  # noqa: E402
from app.ingest import comtrade, eskomsepush, gdelt, opensanctions  # noqa: E402
from app.ingest.base import store_raw  # noqa: E402
from app.models import Entity, Event  # noqa: E402
from app.scoring.runner import compute_score  # noqa: E402

settings = get_settings()


def run_gdelt() -> None:
    db = SessionLocal()
    try:
        entities = db.execute(select(Entity)).scalars().all()
        for e in entities:
            payload = gdelt.fetch_articles(e.canonical_name, timespan="3m")
            doc_id = store_raw(db, source="gdelt", payload=payload)
            for art in gdelt.parse_artlist(payload):
                if not art.seendate:
                    continue
                db.add(Event(
                    entity_id=e.id, event_type="media",
                    occurred_at=art.seendate.astimezone(timezone.utc),
                    tone=art.tone, magnitude=1.0, title=art.title, url=art.url,
                    raw_doc_id=doc_id,
                ))
            tone_payload = gdelt.fetch_tone_timeline(e.canonical_name, timespan="6m")
            vol_payload = gdelt.fetch_volume_timeline(e.canonical_name, timespan="6m")
            tone_doc_id = store_raw(db, source="gdelt_tone", payload=tone_payload)
            vol_doc_id = store_raw(db, source="gdelt_volume", payload=vol_payload)

            tones, _ = gdelt.parse_tone_timeline(tone_payload)
            volumes = gdelt.parse_volume_timeline(vol_payload)
            meta = dict(e.metadata_ or {})
            meta["gdelt_tone_series"] = tones[-12:]
            meta["gdelt_volume_series"] = volumes[-12:]
            e.metadata_ = meta
            db.commit()
            print(
                f"gdelt: {e.canonical_name} "
                f"(articles_doc={doc_id}, tone_doc={tone_doc_id}, volume_doc={vol_doc_id})"
            )
    finally:
        db.close()


def run_eskomsepush() -> None:
    if not settings.eskomsepush_token:
        sys.exit("ESKOMSEPUSH_TOKEN not set")
    db = SessionLocal()
    try:
        payload = eskomsepush.national_status(settings.eskomsepush_token)
        store_raw(db, source="eskomsepush", payload=payload)
        print(f"national stage: {eskomsepush.current_stage(payload)}")
    finally:
        db.close()


def run_opensanctions() -> None:
    db = SessionLocal()
    try:
        entities = db.execute(select(Entity)).scalars().all()
        for e in entities:
            score = opensanctions.screen_and_store(
                db,
                settings.opensanctions_base,
                settings.opensanctions_key,
                name=e.canonical_name,
                country=e.country_iso2,
            )
            meta = dict(e.metadata_ or {})
            meta["sanction_score"] = score
            e.metadata_ = meta
            db.commit()
            print(f"opensanctions: {e.canonical_name} score={score:.3f}")
    finally:
        db.close()


def run_comtrade(year: int, flow: str) -> None:
    if not settings.comtrade_key:
        sys.exit("COMTRADE_KEY not set")
    db = SessionLocal()
    try:
        doc_id = comtrade.ingest_sa_trade(db, settings.comtrade_key, year=year, flow=flow)
        print(f"comtrade {year} {flow}: stored raw doc {doc_id}")
    finally:
        db.close()


def _latest_national_stage() -> int:
    if settings.eskomsepush_token:
        payload = eskomsepush.national_status(settings.eskomsepush_token)
        return eskomsepush.current_stage(payload)
    return 0


def run_score(stage_override: int | None = None) -> None:
    stage = stage_override if stage_override is not None else _latest_national_stage()
    db = SessionLocal()
    try:
        entities = db.execute(select(Entity).order_by(Entity.id)).scalars().all()
        for e in entities:
            score = compute_score(db, e, stage=stage)
            print(f"score: {e.canonical_name} -> {score.total_score:.1f}")
    finally:
        db.close()


def run_full(year: int, flow: str) -> None:
    run_gdelt()
    run_opensanctions()
    if settings.comtrade_key:
        run_comtrade(year, flow)
    else:
        print("comtrade: skipped (COMTRADE_KEY not set)")
    if settings.eskomsepush_token:
        run_eskomsepush()
    else:
        print("eskomsepush: skipped (ESKOMSEPUSH_TOKEN not set)")
    run_score()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "gdelt":
        run_gdelt()
    elif cmd == "opensanctions":
        run_opensanctions()
    elif cmd == "eskomsepush":
        run_eskomsepush()
    elif cmd == "comtrade":
        year = int(sys.argv[2]) if len(sys.argv) > 2 else 2023
        flow = sys.argv[3] if len(sys.argv) > 3 else "M"
        run_comtrade(year, flow)
    elif cmd == "score":
        stage = int(sys.argv[2]) if len(sys.argv) > 2 else None
        run_score(stage)
    elif cmd == "full":
        year = int(sys.argv[2]) if len(sys.argv) > 2 else 2023
        flow = sys.argv[3] if len(sys.argv) > 3 else "M"
        run_full(year, flow)
    else:
        sys.exit(f"unknown command: {cmd}")
