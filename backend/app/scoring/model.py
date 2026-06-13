"""Composite counterparty risk model.

Pure, dependency-light scoring functions (numpy only). Every component is
normalised to 0..100, then combined with weights. Higher = riskier.

Weights are v1 priors. Tune against labelled outcomes once you have them.
Nothing here touches the database, so it is trivially unit-testable.
"""
from __future__ import annotations

from typing import Optional, Sequence
import numpy as np

WEIGHTS = {
    "sanctions": 0.35,
    "media": 0.25,
    "trade": 0.20,
    "ops": 0.10,
    "network": 0.10,
}

# Sector electricity-sensitivity priors (0 = unaffected by loadshedding, 1 = crippled).
SECTOR_SENSITIVITY = {
    "manufacturing": 0.9,
    "mining": 0.85,
    "agriculture": 0.7,
    "retail": 0.6,
    "logistics": 0.65,
    "financial": 0.3,
    "telecoms": 0.4,
    "software": 0.2,
    "services": 0.45,
    "unknown": 0.5,
}


def clamp(x: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return float(max(lo, min(hi, x)))


def sanctions_component(direct_hit_score: float, nearest_hop: Optional[int]) -> float:
    """direct_hit_score: best OpenSanctions match score 0..1 for this entity.
    nearest_hop: graph distance to the closest flagged entity (None if none)."""
    if direct_hit_score >= 0.7:
        return 100.0
    if direct_hit_score >= 0.5:
        # plausible but unconfirmed match — material but not certain
        return clamp(60.0 + (direct_hit_score - 0.5) * 200.0)
    if nearest_hop is not None and nearest_hop > 0:
        return clamp(80.0 / nearest_hop)  # 1 hop=80, 2=40, 3=27
    return 0.0


def media_component(tone_series: Sequence[float], vol_series: Sequence[float]) -> float:
    """tone_series: recent GDELT tone values (negative = adverse).
    vol_series: article counts per period (oldest..newest)."""
    if len(vol_series) < 4:
        # not enough history to judge a spike; lean on tone alone
        neg = max(0.0, -float(np.mean(tone_series))) if len(tone_series) else 0.0
        return clamp(neg * 1.5)
    arr = np.asarray(vol_series, dtype=float)
    baseline, sd = float(np.mean(arr[:-1])), float(np.std(arr[:-1])) + 1e-6
    spike_z = (arr[-1] - baseline) / sd
    neg_tone = max(0.0, -float(np.mean(tone_series[-3:]))) if len(tone_series) else 0.0
    return clamp(neg_tone * 1.5 + max(0.0, spike_z) * 12.0)


def trade_component(partner_shares: Sequence[float], volatile_share: float) -> float:
    """partner_shares: each partner country's fraction of the entity's trade (sum ~1).
    volatile_share: fraction of trade in price-volatile commodities (0..1).
    HHI near 1 means dangerous single-partner dependence."""
    if not partner_shares:
        return clamp(volatile_share * 30.0)
    hhi = float(sum(s * s for s in partner_shares))  # 0..1
    return clamp(hhi * 70.0 + volatile_share * 30.0)


def ops_component(stage: int, sector: str) -> float:
    """stage: current/forecast loadshedding stage 0..8.
    sector: keys SECTOR_SENSITIVITY."""
    sensitivity = SECTOR_SENSITIVITY.get((sector or "unknown").lower(), 0.5)
    return clamp((stage / 8.0) * 100.0 * sensitivity)


def network_component(
    neighbour_scores: Sequence[float], edge_weights: Sequence[float]
) -> float:
    """Risk that bleeds in from connected entities, weighted by edge strength."""
    if not neighbour_scores:
        return 0.0
    w = np.asarray(edge_weights, dtype=float)
    s = np.asarray(neighbour_scores, dtype=float)
    bleed = float(np.sum(s * w) / (np.sum(w) + 1e-6))
    return clamp(bleed * 0.6)  # neighbours contribute at 60%


def total_risk(components: dict[str, float]) -> float:
    """components: dict with keys matching WEIGHTS."""
    score = sum(components.get(k, 0.0) * w for k, w in WEIGHTS.items())
    return round(clamp(score), 1)


def band(score: float) -> str:
    if score < 25:
        return "low"
    if score < 50:
        return "moderate"
    if score < 75:
        return "elevated"
    return "critical"
