"""OpenSanctions screening.

IMPORTANT: OpenSanctions is free for NON-COMMERCIAL use only. To ship a paid
product you need a bulk-data licence and should self-host `yente` (Docker),
pointing OPENSANCTIONS_BASE at your instance. The match contract below is
identical for the hosted API and a self-hosted yente, so code does not change.
"""
from __future__ import annotations

from typing import Any

from .base import RateLimiter, fetch_json, store_raw

_limiter = RateLimiter(min_interval=0.5)


def match_entity(base: str, key: str | None, *, name: str, country: str | None = None,
                 reg_no: str | None = None, schema: str = "Company") -> dict[str, Any]:
    """POST /match/default — returns scored candidate matches.

    fetch_json only does GET, so we use requests directly here for the POST.
    """
    import requests

    props: dict[str, list[str]] = {"name": [name]}
    if country:
        props["country"] = [country]
    if reg_no:
        props["registrationNumber"] = [reg_no]

    body = {"queries": {"q1": {"schema": schema, "properties": props}}}
    headers = {"Content-Type": "application/json"}
    if key:
        headers["Authorization"] = f"ApiKey {key}"

    _limiter.wait()
    r = requests.post(f"{base}/match/default", json=body, headers=headers, timeout=30)
    r.raise_for_status()
    return r.json()


def best_match_score(match_payload: dict[str, Any]) -> float:
    """Pull the top candidate score (0..1) from a /match response."""
    results = (match_payload.get("responses") or {}).get("q1", {}).get("results") or []
    if not results:
        return 0.0
    return float(results[0].get("score") or 0.0)


def screen_and_store(db, base: str, key: str | None, *, name: str,
                     country: str | None = None, reg_no: str | None = None) -> float:
    payload = match_entity(base, key, name=name, country=country, reg_no=reg_no)
    store_raw(db, source="opensanctions", payload=payload, source_url=f"{base}/match/default")
    return best_match_score(payload)
