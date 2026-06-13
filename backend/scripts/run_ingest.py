"""Run live ingestion for tracked entities.

Usage:
  python -m scripts.run_ingest gdelt        # adverse media for all entities
  python -m scripts.run_ingest eskomsepush  # national loadshedding status
  python -m scripts.run_ingest comtrade 2023 M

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
from app.ingest import comtrade, eskomsepush, gdelt  # noqa: E402
from app.ingest.base import store_raw  # noqa: E402
from app.models import Entity, Event  # noqa: E402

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
            db.commit()
            print(f"gdelt: {e.canonical_name}")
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


def run_comtrade(year: int, flow: str) -> None:
    if not settings.comtrade_key:
        sys.exit("COMTRADE_KEY not set")
    db = SessionLocal()
    try:
        doc_id = comtrade.ingest_sa_trade(db, settings.comtrade_key, year=year, flow=flow)
        print(f"comtrade {year} {flow}: stored raw doc {doc_id}")
    finally:
        db.close()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "gdelt":
        run_gdelt()
    elif cmd == "eskomsepush":
        run_eskomsepush()
    elif cmd == "comtrade":
        year = int(sys.argv[2]) if len(sys.argv) > 2 else 2023
        flow = sys.argv[3] if len(sys.argv) > 3 else "M"
        run_comtrade(year, flow)
    else:
        sys.exit(f"unknown command: {cmd}")
