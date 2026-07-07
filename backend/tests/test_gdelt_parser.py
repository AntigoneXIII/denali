import json
from pathlib import Path

from app.ingest import gdelt

FIXTURE = Path(__file__).parent / "fixtures" / "gdelt_artlist.json"


def test_parse_artlist_extracts_rows():
    payload = json.loads(FIXTURE.read_text())
    events = gdelt.parse_artlist(payload)
    assert len(events) == 3
    assert events[0].title.startswith("Acme Holdings faces probe")
    assert events[0].domain == "news24.com"
    assert events[0].sourcecountry == "SF"


def test_parse_artlist_handles_bad_date():
    payload = json.loads(FIXTURE.read_text())
    events = gdelt.parse_artlist(payload)
    # third article has a malformed seendate -> None, must not raise
    assert events[2].seendate is None
    assert events[0].seendate is not None
    assert events[0].seendate.year == 2026


def test_parse_artlist_empty_payload():
    assert gdelt.parse_artlist({}) == []


def test_build_query_defaults_to_south_africa():
    q = gdelt.build_query("Acme Holdings")
    assert "sourcecountry:SF" in q
    assert '"Acme Holdings"' in q


def test_build_query_with_theme():
    q = gdelt.build_query("Acme", theme="CORRUPTION")
    assert "theme:CORRUPTION" in q


def test_parse_tone_timeline():
    payload = {"timeline": [{"data": [{"date": "x", "value": -3.2},
                                       {"date": "y", "value": -5.0}]}]}
    tones, _ = gdelt.parse_tone_timeline(payload)
    assert tones == [-3.2, -5.0]


def test_parse_volume_timeline_empty():
    assert gdelt.parse_volume_timeline({}) == []


class _FakeResp:
    def __init__(self, payload):
        self._payload = payload

    def raise_for_status(self):
        return None

    def json(self):
        return self._payload


class _FakeSession:
    def __init__(self):
        self.last_params = None

    def get(self, url, params=None, timeout=30):
        self.last_params = params
        return _FakeResp({"timeline": []})


def test_fetch_volume_timeline_uses_expected_mode():
    fake = _FakeSession()
    gdelt.fetch_volume_timeline("Acme", session=fake)
    assert fake.last_params["mode"] == "timelinevol"
    assert fake.last_params["format"] == "json"
