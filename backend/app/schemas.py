"""Pydantic schemas for API responses."""
from __future__ import annotations

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel


class ScoreOut(BaseModel):
    total_score: float
    band: str
    components: dict[str, float]
    explanation: list[Any] = []
    scored_at: Optional[datetime] = None


class EntitySummary(BaseModel):
    id: int
    canonical_name: str
    entity_type: str
    country_iso2: Optional[str] = None
    sector: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    score: Optional[float] = None
    band: Optional[str] = None


class EventOut(BaseModel):
    id: int
    event_type: str
    occurred_at: datetime
    tone: Optional[float] = None
    magnitude: Optional[float] = None
    title: Optional[str] = None
    url: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None


class EdgeOut(BaseModel):
    id: int
    src_entity: int
    dst_entity: int
    edge_type: str
    weight: float


class GraphNode(BaseModel):
    id: int
    name: str
    score: Optional[float] = None
    band: Optional[str] = None


class GraphOut(BaseModel):
    nodes: list[GraphNode]
    edges: list[EdgeOut]


class EntityDetail(EntitySummary):
    metadata: dict[str, Any] = {}
    score_detail: Optional[ScoreOut] = None
    events: list[EventOut] = []
    graph: Optional[GraphOut] = None
