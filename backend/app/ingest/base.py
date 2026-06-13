"""Shared ingestion plumbing: polite rate limiting, retries, and idempotent
storage into raw_documents (dedupe by content hash)."""
from __future__ import annotations

import hashlib
import json
import time
from typing import Any

from sqlalchemy import text
from sqlalchemy.orm import Session


class RateLimiter:
    """Simple minimum-interval limiter. GDELT publishes no hard limit, so we
    self-throttle to ~1 req/sec by default; tighten per source as needed."""

    def __init__(self, min_interval: float = 1.0) -> None:
        self.min_interval = min_interval
        self._last = 0.0

    def wait(self) -> None:
        elapsed = time.monotonic() - self._last
        if elapsed < self.min_interval:
            time.sleep(self.min_interval - elapsed)
        self._last = time.monotonic()


def _hash_payload(payload: Any) -> str:
    blob = json.dumps(payload, sort_keys=True, default=str).encode()
    return hashlib.sha256(blob).hexdigest()


def store_raw(db: Session, *, source: str, payload: Any, source_url: str | None = None) -> int | None:
    """Insert a raw document, skipping if an identical payload already exists.
    Returns the row id, or None if it was a duplicate."""
    h = _hash_payload(payload)
    row = db.execute(
        text(
            """
            INSERT INTO raw_documents (source, source_url, payload, payload_hash)
            VALUES (:source, :url, :payload, :hash)
            ON CONFLICT (source, payload_hash) DO NOTHING
            RETURNING id
            """
        ),
        {"source": source, "url": source_url, "payload": json.dumps(payload), "hash": h},
    ).first()
    db.commit()
    return row[0] if row else None


def fetch_json(url: str, *, params: dict | None = None, headers: dict | None = None,
               limiter: RateLimiter | None = None, retries: int = 3, backoff: float = 2.0,
               timeout: int = 30) -> dict:
    """GET JSON with retry/backoff. Imported requests lazily."""
    import requests

    if limiter:
        limiter.wait()
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            r = requests.get(url, params=params, headers=headers, timeout=timeout)
            r.raise_for_status()
            return r.json()
        except Exception as e:  # noqa: BLE001 - want broad retry
            last_err = e
            time.sleep(backoff ** attempt)
    raise RuntimeError(f"fetch_json failed for {url}: {last_err}")
