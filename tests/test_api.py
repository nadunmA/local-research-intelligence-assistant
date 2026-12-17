from pathlib import Path

from fastapi.testclient import TestClient

from src.api.main import app, get_pipeline


class FakePipeline:
    def __init__(self, should_fail: bool = False):
        self.should_fail = should_fail

    def answer_question(self, question: str, top_k: int = 8) -> dict:
        if self.should_fail:
            raise RuntimeError(
                "Failed to communicate with Ollama: connection refused"
            )

        return {
            "question": question,
            "answer": "Five APR agents are studied [S1][S2].",
            "context_sufficient": True,
            "sources": [
                {
                    "source_id": "S1",
                    "paper_name": "2506.08311v3",
                    "page_number": 6,
                    "chunk_id": "2506.08311v3_p6_c0",
                    "text": "Sample snippet from page 6.",
                },
                {
                    "source_id": "S2",
                    "paper_name": "2506.08311v3",
                    "page_number": 7,
                    "chunk_id": "2506.08311v3_p7_c0",
                    "text": "Sample snippet from page 7.",
                },
            ][:top_k],
        }


def test_health_endpoint(monkeypatch):
    monkeypatch.setattr(
        "src.api.main.is_ollama_available",
        lambda: True
    )

    client = TestClient(app)

    response = client.get("/api/health")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "ok"
    assert data["ollama_available"] is True
    assert data["model"] == "llama3.2:3b"


def test_papers_endpoint():
    client = TestClient(app)

    response = client.get("/api/papers")

    assert response.status_code == 200

    papers = response.json()

    expected_paper_names = {
        pdf.stem
        for pdf in Path("data/papers").glob("*.pdf")
    }

    actual_paper_names = {
        paper["paper_name"]
        for paper in papers
    }

    assert actual_paper_names == expected_paper_names

    for paper in papers:
        assert "paper_name" in paper
        assert paper["page_count"] > 0
        assert paper["chunk_count"] > 0


def test_ask_valid_request():
    app.dependency_overrides[get_pipeline] = lambda: FakePipeline()

    try:
        client = TestClient(app)

        response = client.post(
            "/api/ask",
            json={
                "question": "Which APR agents are studied?",
                "top_k": 8,
            },
        )

        assert response.status_code == 200

        data = response.json()

        assert data["question"] == "Which APR agents are studied?"
        assert data["context_sufficient"] is True
        assert "[S1]" in data["answer"]
        assert len(data["sources"]) == 2
        assert data["sources"][0]["text"] == "Sample snippet from page 6."
        assert data["top_k"] == 8
        assert isinstance(data["latency_ms"], float)
        assert data["latency_ms"] >= 0

    finally:
        app.dependency_overrides.clear()


def test_ask_blank_question_returns_422():
    app.dependency_overrides[get_pipeline] = lambda: FakePipeline()

    try:
        client = TestClient(app)

        response = client.post(
            "/api/ask",
            json={
                "question": "   \t\n  ",
                "top_k": 8,
            },
        )

        assert response.status_code == 422

    finally:
        app.dependency_overrides.clear()


def test_ask_invalid_top_k_returns_422():
    app.dependency_overrides[get_pipeline] = lambda: FakePipeline()

    try:
        client = TestClient(app)

        res_zero = client.post(
            "/api/ask",
            json={"question": "Valid question?", "top_k": 0},
        )

        res_high = client.post(
            "/api/ask",
            json={"question": "Valid question?", "top_k": 50},
        )

        assert res_zero.status_code == 422
        assert res_high.status_code == 422

    finally:
        app.dependency_overrides.clear()


def test_ask_ollama_unreachable_returns_503():
    app.dependency_overrides[get_pipeline] = (
        lambda: FakePipeline(should_fail=True)
    )

    try:
        client = TestClient(app)

        response = client.post(
            "/api/ask",
            json={
                "question": "Valid question?",
                "top_k": 5,
            },
        )

        assert response.status_code == 503
        assert "ollama serve" in response.json()["detail"]

    finally:
        app.dependency_overrides.clear()