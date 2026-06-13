"""EskomSePush ingestor — loadshedding signal (free tier ~50 calls/day).

The free quota means you cannot poll per entity live. Strategy: geocode each
entity to an area id once (cached), poll /status a few times daily, and model
disruption from the national stage + the area schedule.
"""
from __future__ import annotations

from typing import Any

from .base import RateLimiter, fetch_json, store_raw

BASE = "https://developer.sepush.co.za/business/2.0"
_limiter = RateLimiter(min_interval=2.0)  # 50/day -> stay gentle


def _headers(token: str) -> dict[str, str]:
    return {"token": token}


def search_area(token: str, text_query: str) -> dict[str, Any]:
    return fetch_json(f"{BASE}/areas_search", params={"text": text_query},
                      headers=_headers(token), limiter=_limiter)


def area_schedule(token: str, area_id: str) -> dict[str, Any]:
    return fetch_json(f"{BASE}/area", params={"id": area_id},
                      headers=_headers(token), limiter=_limiter)


def national_status(token: str) -> dict[str, Any]:
    return fetch_json(f"{BASE}/status", headers=_headers(token), limiter=_limiter)


def ingest_status(db, token: str) -> int | None:
    payload = national_status(token)
    return store_raw(db, source="eskomsepush", payload=payload, source_url=f"{BASE}/status")


def current_stage(status_payload: dict[str, Any]) -> int:
    """Extract the current national stage (0..8) from a /status response."""
    status = status_payload.get("status") or {}
    # Prefer Eskom national; fall back to the first provider present.
    national = status.get("eskom") or next(iter(status.values()), {})
    stage = (national.get("stage") if isinstance(national, dict) else None) or 0
    try:
        return int(stage)
    except (TypeError, ValueError):
        return 0
