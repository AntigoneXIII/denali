"""REST API routes."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Edge, Entity, Event, RiskScore
from ..scoring.model import band
from ..schemas import (
    EdgeOut,
    EntityDetail,
    EntitySummary,
    EventOut,
    GraphNode,
    GraphOut,
    ScoreOut,
)

router = APIRouter()


def _latest_score(db: Session, entity_id: int) -> RiskScore | None:
    return db.execute(
        select(RiskScore)
        .where(RiskScore.entity_id == entity_id)
        .order_by(RiskScore.scored_at.desc())
        .limit(1)
    ).scalar_one_or_none()


def _summary(db: Session, e: Entity) -> EntitySummary:
    s = _latest_score(db, e.id)
    return EntitySummary(
        id=e.id, canonical_name=e.canonical_name, entity_type=e.entity_type,
        country_iso2=e.country_iso2, sector=e.sector, lat=e.lat, lon=e.lon,
        score=s.total_score if s else None,
        band=band(s.total_score) if s else None,
    )


@router.get("/search", response_model=list[EntitySummary])
def search(q: str = Query("", min_length=0), limit: int = 25, db: Session = Depends(get_db)):
    stmt = select(Entity)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(Entity.canonical_name.ilike(like)))
    stmt = stmt.limit(limit)
    return [_summary(db, e) for e in db.execute(stmt).scalars()]


@router.get("/entities", response_model=list[EntitySummary])
def list_entities(limit: int = 100, db: Session = Depends(get_db)):
    rows = db.execute(select(Entity).limit(limit)).scalars()
    out = [_summary(db, e) for e in rows]
    out.sort(key=lambda x: (x.score is None, -(x.score or 0)))
    return out


@router.get("/entities/{entity_id}", response_model=EntityDetail)
def get_entity(entity_id: int, db: Session = Depends(get_db)):
    e = db.get(Entity, entity_id)
    if not e:
        raise HTTPException(404, "Entity not found")

    s = _latest_score(db, entity_id)
    score_detail = None
    if s:
        score_detail = ScoreOut(
            total_score=s.total_score, band=band(s.total_score),
            components=s.components, explanation=s.explanation, scored_at=s.scored_at,
        )

    events = db.execute(
        select(Event).where(Event.entity_id == entity_id)
        .order_by(Event.occurred_at.desc()).limit(50)
    ).scalars()
    events_out = [
        EventOut(
            id=ev.id, event_type=ev.event_type, occurred_at=ev.occurred_at,
            tone=ev.tone, magnitude=ev.magnitude, title=ev.title, url=ev.url,
            lat=ev.lat, lon=ev.lon,
        )
        for ev in events
    ]

    graph = _build_graph(db, entity_id)

    base = _summary(db, e)
    return EntityDetail(
        **base.model_dump(),
        metadata=e.metadata_ or {},
        score_detail=score_detail,
        events=events_out,
        graph=graph,
    )


def _build_graph(db: Session, entity_id: int, hops: int = 1) -> GraphOut:
    """1-hop neighbourhood graph around the entity (extend with a recursive CTE
    for multi-hop)."""
    edges = db.execute(
        select(Edge).where(or_(Edge.src_entity == entity_id, Edge.dst_entity == entity_id))
    ).scalars().all()
    node_ids = {entity_id}
    for e in edges:
        node_ids.add(e.src_entity)
        node_ids.add(e.dst_entity)

    nodes = []
    for nid in node_ids:
        ent = db.get(Entity, nid)
        if not ent:
            continue
        s = _latest_score(db, nid)
        nodes.append(GraphNode(
            id=nid, name=ent.canonical_name,
            score=s.total_score if s else None,
            band=band(s.total_score) if s else None,
        ))
    edges_out = [
        EdgeOut(id=e.id, src_entity=e.src_entity, dst_entity=e.dst_entity,
                edge_type=e.edge_type, weight=e.weight or 1.0)
        for e in edges
    ]
    return GraphOut(nodes=nodes, edges=edges_out)


@router.get("/map", response_model=list[EntitySummary])
def map_points(db: Session = Depends(get_db)):
    rows = db.execute(
        select(Entity).where(Entity.lat.is_not(None), Entity.lon.is_not(None))
    ).scalars()
    return [_summary(db, e) for e in rows]
