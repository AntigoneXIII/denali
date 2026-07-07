from app.ingest import opensanctions


def test_best_match_score_returns_zero_when_empty():
    assert opensanctions.best_match_score({}) == 0.0


def test_best_match_score_uses_top_result():
    payload = {
        "responses": {
            "q1": {
                "results": [
                    {"score": 0.82},
                    {"score": 0.41},
                ]
            }
        }
    }
    assert opensanctions.best_match_score(payload) == 0.82
