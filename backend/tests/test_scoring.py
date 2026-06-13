from app.scoring import model as m


def test_direct_sanction_hit_maxes_component():
    assert m.sanctions_component(0.95, None) == 100.0


def test_network_proximity_decays_with_hops():
    one = m.sanctions_component(0.0, 1)
    two = m.sanctions_component(0.0, 2)
    three = m.sanctions_component(0.0, 3)
    assert one > two > three
    assert one == 80.0


def test_no_sanction_signal_is_zero():
    assert m.sanctions_component(0.1, None) == 0.0


def test_media_spike_raises_score():
    quiet = m.media_component([-1, -1, -1, -1], [2, 2, 2, 2])
    spike = m.media_component([-8, -9, -7, -8], [2, 2, 2, 40])
    assert spike > quiet
    assert spike > 50


def test_media_handles_short_series():
    # fewer than 4 points: should not raise, leans on tone
    assert m.media_component([-10, -10], [3, 3]) > 0


def test_trade_single_partner_is_risky():
    concentrated = m.trade_component([1.0], 0.0)
    diversified = m.trade_component([0.2, 0.2, 0.2, 0.2, 0.2], 0.0)
    assert concentrated > diversified
    assert concentrated == 70.0  # hhi=1 * 70


def test_ops_scales_with_stage_and_sector():
    soft = m.ops_component(6, "software")
    mfg = m.ops_component(6, "manufacturing")
    assert mfg > soft
    assert m.ops_component(0, "manufacturing") == 0.0


def test_ops_unknown_sector_defaults():
    assert m.ops_component(8, "nonsense-sector") == m.ops_component(8, "unknown")


def test_network_bleed_weighted():
    none = m.network_component([], [])
    some = m.network_component([90, 10], [1.0, 0.1])
    assert none == 0.0
    assert some > 0


def test_total_and_band():
    comps = {
        "sanctions": 100.0,
        "media": 80.0,
        "trade": 70.0,
        "ops": 54.0,
        "network": 40.0,
    }
    total = m.total_risk(comps)
    # 100*.35 + 80*.25 + 70*.20 + 54*.10 + 40*.10 = 35+20+14+5.4+4 = 78.4
    assert total == 78.4
    assert m.band(total) == "critical"
    assert m.band(10) == "low"
    assert m.band(40) == "moderate"
    assert m.band(60) == "elevated"
