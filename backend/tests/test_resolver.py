from app.resolve import resolver as r


def test_normalise_strips_suffixes():
    assert r.normalise("Acme Holdings (Pty) Ltd") == "acme"
    assert r.normalise("ACME LIMITED") == "acme"


def test_similar_names_match_above_threshold():
    cands = [(1, "Acme Holdings (Pty) Ltd"), (2, "Cape Coastal Foods")]
    eid, score = r.best_candidate("ACME Holdings Limited", cands)
    assert eid == 1
    assert score >= 0.82


def test_dissimilar_name_no_match():
    cands = [(1, "Acme Holdings (Pty) Ltd")]
    eid, score = r.best_candidate("Zonke Telecoms", cands)
    assert eid is None
