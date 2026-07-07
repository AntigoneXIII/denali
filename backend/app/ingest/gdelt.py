"""GDELT DOC 2.0 client + parser.

The parser is split from the fetch so it can be unit-tested against a saved
fixture without hitting the network. South Africa FIPS code is 'SF'.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Optional

GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc"


@dataclass
class MediaEvent:
    title: str
    url: str
    domain: str
    seendate: Optional[datetime]
    tone: Optional[float]
    sourcecountry: Optional[str] = None
    raw: dict[str, Any] = field(default_factory=dict)


def _parse_seendate(value: str | None) -> Optional[datetime]:
    """GDELT seendate format: YYYYMMDDTHHMMSSZ."""
    if not value:
        return None
    try:
        return datetime.strptime(value, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    except (ValueError, TypeError):
        return None


def parse_artlist(payload: dict[str, Any]) -> list[MediaEvent]:
    """Parse a GDELT mode=artlist JSON response into MediaEvent rows.

    GDELT's artlist articles do not include tone directly; tone is enriched
    separately from a timelinetone call. We default tone to None here.
    """
    articles = payload.get("articles") or []
    out: list[MediaEvent] = []
    for a in articles:
        out.append(
            MediaEvent(
                title=(a.get("title") or "").strip(),
                url=a.get("url") or "",
                domain=a.get("domain") or "",
                seendate=_parse_seendate(a.get("seendate")),
                tone=_coerce_float(a.get("tone")),
                sourcecountry=a.get("sourcecountry"),
                raw=a,
            )
        )
    return out


def parse_tone_timeline(payload: dict[str, Any]) -> tuple[list[float], list[float]]:
    """Parse mode=timelinetone into (tone_series, date_buckets-as-floats).

    Returns the per-bucket average tone values, oldest..newest.
    """
    series = payload.get("timeline") or []
    if not series:
        return [], []
    points = series[0].get("data") or []
    tones = [_coerce_float(p.get("value")) for p in points]
    tones = [t for t in tones if t is not None]
    return tones, []


def parse_volume_timeline(payload: dict[str, Any]) -> list[float]:
    """Parse mode=timelinevol into a per-bucket article-volume series."""
    series = payload.get("timeline") or []
    if not series:
        return []
    points = series[0].get("data") or []
    vols = [_coerce_float(p.get("value")) for p in points]
    return [v for v in vols if v is not None]


def _coerce_float(v: Any) -> Optional[float]:
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def build_query(entity_name: str, *, sourcecountry: str = "SF", theme: str | None = None) -> str:
    q = f'"{entity_name}" sourcecountry:{sourcecountry}'
    if theme:
        q += f" theme:{theme}"
    return q


# ── Live fetchers (kept thin; imported lazily so tests don't need requests) ──
def fetch_articles(entity_name: str, *, timespan: str = "3m", maxrecords: int = 250,
                   theme: str | None = None, session=None) -> dict[str, Any]:
    import requests
    s = session or requests
    params = {
        "query": build_query(entity_name, theme=theme),
        "mode": "artlist",
        "maxrecords": maxrecords,
        "format": "json",
        "timespan": timespan,
        "sort": "datedesc",
    }
    r = s.get(GDELT_DOC_URL, params=params, timeout=30)
    r.raise_for_status()
    return r.json()


def fetch_tone_timeline(entity_name: str, *, timespan: str = "6m", session=None) -> dict[str, Any]:
    import requests
    s = session or requests
    params = {
        "query": build_query(entity_name),
        "mode": "timelinetone",
        "format": "json",
        "timespan": timespan,
    }
    r = s.get(GDELT_DOC_URL, params=params, timeout=30)
    r.raise_for_status()
    return r.json()


def fetch_volume_timeline(entity_name: str, *, timespan: str = "6m", session=None) -> dict[str, Any]:
    import requests
    s = session or requests
    params = {
        "query": build_query(entity_name),
        "mode": "timelinevol",
        "format": "json",
        "timespan": timespan,
    }
    r = s.get(GDELT_DOC_URL, params=params, timeout=30)
    r.raise_for_status()
    return r.json()
