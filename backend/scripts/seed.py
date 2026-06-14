"""Seed the database with a realistic SA demo dataset so the UI renders
immediately. Idempotent-ish: clears the demo tables first.

Run: python -m scripts.seed
"""
from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import text  # noqa: E402

from app.db import SessionLocal, engine  # noqa: E402
from app.models import Edge, Entity, Event, RiskScore  # noqa: E402
from app.scoring.runner import compute_score  # noqa: E402

NOW = datetime.now(timezone.utc)

# (name, sector, city, lat, lon, sanction_score, nearest_hop, partner_shares, volatile_share)
ENTITIES = [
    ("Sasol Limited", "manufacturing", "Sandton", -26.107, 28.056, 0.0, None, [0.34, 0.22, 0.18, 0.14, 0.12], 0.61),
    ("Transnet SOC Ltd", "logistics", "Pretoria", -25.746, 28.188, 0.0, 2, [0.5, 0.3, 0.2], 0.2),
    ("Acme Holdings (Pty) Ltd", "mining", "Rustenburg", -25.667, 27.242, 0.58, 1, [0.78, 0.22], 0.74),
    ("Cape Coastal Foods", "agriculture", "Cape Town", -33.925, 18.424, 0.0, None, [0.4, 0.35, 0.25], 0.55),
    ("Durban Port Logistics", "logistics", "Durban", -29.871, 31.025, 0.0, 2, [0.45, 0.3, 0.25], 0.3),
    ("Tugela Capital Partners", "financial", "Sandton", -26.105, 28.053, 0.0, 3, [0.6, 0.4], 0.1),
    ("Highveld Steelworks", "manufacturing", "eMalahleni", -25.873, 29.234, 0.0, 1, [0.82, 0.18], 0.69),
    ("Kalahari Resources", "mining", "Kuruman", -27.452, 23.432, 0.71, None, [0.9, 0.1], 0.81),
    ("Table Bay Telecom", "telecoms", "Cape Town", -33.918, 18.423, 0.0, None, [0.33, 0.33, 0.34], 0.05),
    ("Umhlanga Software Co", "software", "Umhlanga", -29.727, 31.084, 0.0, None, [], 0.0),
]

# directed edges: (src_name, dst_name, type, weight)
EDGES = [
    ("Acme Holdings (Pty) Ltd", "Kalahari Resources", "trades_with", 0.9),
    ("Acme Holdings (Pty) Ltd", "Highveld Steelworks", "owns", 0.7),
    ("Transnet SOC Ltd", "Durban Port Logistics", "trades_with", 0.8),
    ("Tugela Capital Partners", "Acme Holdings (Pty) Ltd", "owns", 0.4),
    ("Highveld Steelworks", "Sasol Limited", "trades_with", 0.5),
    ("Durban Port Logistics", "Cape Coastal Foods", "trades_with", 0.6),
]

# media events: (entity_name, days_ago, tone, title)
MEDIA = [
    ("Acme Holdings (Pty) Ltd", 30, -2.1, "Acme Holdings expands platinum output"),
    ("Acme Holdings (Pty) Ltd", 14, -4.5, "Questions raised over Acme supplier contracts"),
    ("Acme Holdings (Pty) Ltd", 7, -6.8, "Regulator opens probe into Acme payments"),
    ("Acme Holdings (Pty) Ltd", 3, -7.9, "Acme board faces scrutiny amid widening probe"),
    ("Acme Holdings (Pty) Ltd", 1, -8.4, "Lenders review exposure to Acme Holdings"),
    ("Kalahari Resources", 20, -3.0, "Kalahari Resources flagged in cross-border review"),
    ("Kalahari Resources", 5, -5.5, "Watchdog names Kalahari in sanctions screening"),
    ("Highveld Steelworks", 25, -1.2, "Highveld Steel restarts furnace after outage"),
    ("Sasol Limited", 12, 1.5, "Sasol reports steady quarterly output"),
    ("Durban Port Logistics", 9, -2.0, "Port congestion slows Durban container flow"),
]

STAGE = 4  # current demo loadshedding stage


def run() -> None:
    db = SessionLocal()
    try:
        # wipe demo tables (FK order)
        for tbl in ("risk_scores", "edges", "events", "observations", "entities"):
            db.execute(text(f"TRUNCATE {tbl} RESTART IDENTITY CASCADE"))
        db.commit()

        by_name: dict[str, Entity] = {}
        for (name, sector, city, lat, lon, ss, hop, shares, vol) in ENTITIES:
            e = Entity(
                entity_type="company", canonical_name=name, country_iso2="ZA",
                sector=sector, lat=lat, lon=lon,
                metadata_={
                    "city": city,
                    "sanction_score": ss,
                    "sanction_nearest_hop": hop,
                    "partner_shares": shares,
                    "volatile_share": vol,
                },
            )
            db.add(e)
            by_name[name] = e
        db.commit()
        for e in by_name.values():
            db.refresh(e)

        for (src, dst, etype, w) in EDGES:
            db.add(Edge(src_entity=by_name[src].id, dst_entity=by_name[dst].id,
                        edge_type=etype, weight=w))
        db.commit()

        for (name, days, tone, title) in MEDIA:
            db.add(Event(
                entity_id=by_name[name].id, event_type="media",
                occurred_at=NOW - timedelta(days=days), tone=tone, magnitude=1.0,
                title=title, url="https://example.co.za/" + str(abs(hash(title)) % 99999),
                lat=by_name[name].lat, lon=by_name[name].lon,
            ))
        db.commit()

        # Score leaves first so network bleed has neighbour scores to read.
        order = ["Kalahari Resources", "Highveld Steelworks", "Sasol Limited",
                 "Cape Coastal Foods", "Durban Port Logistics", "Table Bay Telecom",
                 "Umhlanga Software Co", "Acme Holdings (Pty) Ltd",
                 "Transnet SOC Ltd", "Tugela Capital Partners"]
        for name in order:
            compute_score(db, by_name[name], stage=STAGE)

        n = db.query(Entity).count()
        print(f"Seeded {n} entities, {len(EDGES)} edges, {len(MEDIA)} media events.")
        print("Top scores:")
        for s in db.query(RiskScore).order_by(RiskScore.total_score.desc()).limit(5):
            print(f"  {by_name_lookup(by_name, s.entity_id):32s} {s.total_score:5.1f}")
    finally:
        db.close()


def by_name_lookup(by_name: dict[str, Entity], entity_id: int) -> str:
    for n, e in by_name.items():
        if e.id == entity_id:
            return n
    return f"#{entity_id}"


if __name__ == "__main__":
    run()
