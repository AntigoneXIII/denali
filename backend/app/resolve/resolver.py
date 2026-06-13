"""Entity resolution.

v1 ships a transparent fuzzy matcher (good enough to demo and to bootstrap).
The Splink probabilistic model is the real upgrade path — wire it in
`resolve_with_splink` when you have enough observations to train on.

This is the highest-value component in the system: it is what turns a pile of
feeds into a linked ontology. Treat the fuzzy matcher as scaffolding.
"""
from __future__ import annotations

import re
from difflib import SequenceMatcher

_SUFFIXES = re.compile(
    r"\b(pty|proprietary|ltd|limited|inc|incorporated|holdings?|group|co|company|"
    r"sa|rsa|plc|llc|cc)\b",
    re.IGNORECASE,
)
_NONWORD = re.compile(r"[^a-z0-9 ]+")


def normalise(name: str) -> str:
    n = name.lower()
    n = _SUFFIXES.sub(" ", n)
    n = _NONWORD.sub(" ", n)
    return re.sub(r"\s+", " ", n).strip()


def similarity(a: str, b: str) -> float:
    return SequenceMatcher(None, normalise(a), normalise(b)).ratio()


def block_key(name: str) -> str:
    """Cheap blocking key to avoid O(n^2) comparisons."""
    norm = normalise(name)
    return norm[:4] if norm else ""


def best_candidate(name: str, candidates: list[tuple[int, str]],
                   threshold: float = 0.82) -> tuple[int | None, float]:
    """Return (entity_id, score) of the best match above threshold, else (None, best)."""
    bk = block_key(name)
    best_id, best_score = None, 0.0
    for cid, cname in candidates:
        if bk and block_key(cname) and bk[0] != block_key(cname)[0]:
            continue  # crude block: skip clearly unrelated
        s = similarity(name, cname)
        if s > best_score:
            best_id, best_score = cid, s
    if best_score >= threshold:
        return best_id, best_score
    return None, best_score


def resolve_with_splink(*args, **kwargs):  # pragma: no cover - upgrade path
    """Placeholder for the Splink probabilistic linkage model.

    Install `splink`, build a settings dict with comparisons on name
    (jaro_winkler), registration number (exact), address (token), and country
    (exact), train on the observations table, then collapse predicted clusters
    into canonical entities. See README §Entity resolution.
    """
    raise NotImplementedError(
        "Splink model not wired yet — use best_candidate() for v1. See README."
    )
