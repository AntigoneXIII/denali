"""UN Comtrade ingestor (new endpoint comtradeapi.un.org).

Free registered tier: 500 calls/day, up to 100k records/call. SA reporter = 710.
Computes the partner-concentration (HHI) and volatile-commodity share that
feed the trade component of the risk model.
"""
from __future__ import annotations

from typing import Any

from .base import RateLimiter, fetch_json, store_raw

COMTRADE_URL = "https://comtradeapi.un.org/data/v1/get/C/A/HS"
SA_REPORTER = 710

# HS 2-digit chapters considered price-volatile (energy, metals, ags).
VOLATILE_HS_CHAPTERS = {"27", "26", "71", "72", "10", "15", "09"}

_limiter = RateLimiter(min_interval=1.0)


def fetch_sa_trade(key: str, *, year: int, flow: str = "M") -> dict[str, Any]:
    """flow: 'M' imports, 'X' exports. partnerCode omitted = all partners."""
    params = {
        "reporterCode": SA_REPORTER,
        "period": year,
        "flowCode": flow,
        "cmdCode": "TOTAL",
    }
    headers = {"Ocp-Apim-Subscription-Key": key}
    return fetch_json(COMTRADE_URL, params=params, headers=headers, limiter=_limiter)


def ingest_sa_trade(db, key: str, *, year: int, flow: str = "M") -> int | None:
    payload = fetch_sa_trade(key, year=year, flow=flow)
    return store_raw(db, source="comtrade", payload=payload,
                     source_url=f"{COMTRADE_URL}?reporterCode={SA_REPORTER}&period={year}&flowCode={flow}")


def partner_shares(records: list[dict[str, Any]]) -> list[float]:
    """From Comtrade rows, return each partner's fraction of total trade value."""
    totals: dict[str, float] = {}
    for r in records:
        partner = str(r.get("partnerCode") or r.get("partnerDesc") or "?")
        val = float(r.get("primaryValue") or r.get("TradeValue") or 0.0)
        if partner in ("0", "World", "all"):
            continue
        totals[partner] = totals.get(partner, 0.0) + val
    grand = sum(totals.values())
    if grand <= 0:
        return []
    return sorted((v / grand for v in totals.values()), reverse=True)


def volatile_share(records: list[dict[str, Any]]) -> float:
    """Fraction of trade value in price-volatile HS chapters."""
    vol = 0.0
    total = 0.0
    for r in records:
        val = float(r.get("primaryValue") or 0.0)
        total += val
        cmd = str(r.get("cmdCode") or "")[:2]
        if cmd in VOLATILE_HS_CHAPTERS:
            vol += val
    return (vol / total) if total > 0 else 0.0
