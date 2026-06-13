"""Assemble component inputs for an entity from the database, compute the
composite score, and persist it with an evidence trail."""
from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Edge, Entity, Event, RiskScore
from . import model as m


def _media_inputs(db: Session, entity_id: int):
    rows = db.execute(
        select(Event.tone, Event.occurred_at)
        .where(Event.entity_id == entity_id, Event.event_type == "media")
        .order_by(Event.occurred_at)
    ).all()
    tones = [r.tone for r in rows if r.tone is not None]
    # bucket volume by ISO week for a simple spike signal
    buckets: dict[str, int] = {}
    for r in rows:
        wk = r.occurred_at.strftime("%Y-%W")
        buckets[wk] = buckets.get(wk, 0) + 1
    vols = [buckets[k] for k in sorted(buckets)]
    return tones, vols


def _network_inputs(db: Session, entity_id: int):
    edges = db.execute(
        select(Edge.dst_entity, Edge.weight).where(Edge.src_entity == entity_id)
    ).all()
    scores, weights = [], []
    for dst, w in edges:
        latest = db.execute(
            select(RiskScore.total_score)
            .where(RiskScore.entity_id == dst)
            .order_by(RiskScore.scored_at.desc())
            .limit(1)
        ).scalar()
        if latest is not None:
            scores.append(latest)
            weights.append(w or 1.0)
    return scores, weights


def compute_score(db: Session, entity: Entity, *, stage: int = 0) -> RiskScore:
    meta = entity.metadata_ or {}

    sanctions = m.sanctions_component(
        float(meta.get("sanction_score", 0.0)),
        meta.get("sanction_nearest_hop"),
    )
    tones, vols = _media_inputs(db, entity.id)
    media = m.media_component(tones, vols)
    trade = m.trade_component(
        meta.get("partner_shares", []),
        float(meta.get("volatile_share", 0.0)),
    )
    ops = m.ops_component(stage, entity.sector or "unknown")
    nb_scores, nb_weights = _network_inputs(db, entity.id)
    network = m.network_component(nb_scores, nb_weights)

    components = {
        "sanctions": round(sanctions, 1),
        "media": round(media, 1),
        "trade": round(trade, 1),
        "ops": round(ops, 1),
        "network": round(network, 1),
    }
    total = m.total_risk(components)

    # Evidence trail: the most negative recent media items.
    evidence = db.execute(
        select(Event.id, Event.title, Event.url, Event.tone)
        .where(Event.entity_id == entity.id, Event.event_type == "media")
        .order_by(Event.tone.asc().nulls_last())
        .limit(3)
    ).all()
    explanation = [
        {"event_id": e.id, "title": e.title, "url": e.url, "tone": e.tone}
        for e in evidence
    ]

    score = RiskScore(
        entity_id=entity.id,
        scored_at=datetime.now(timezone.utc),
        total_score=total,
        components=components,
        explanation=explanation,
    )
    db.add(score)
    db.commit()
    db.refresh(score)
    return score
