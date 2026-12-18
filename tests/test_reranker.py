import pytest

from src.retrieval.hybrid_retriever import HybridRetriever
from src.retrieval.reranker import CrossEncoderReranker


class FakeCrossEncoder:
    def predict(self, pairs):
        scores = []
        for query, text in pairs:
            if "table 1" in text.lower() or "service issue" in text.lower():
                scores.append(9.5)
            elif "relevant" in text.lower():
                scores.append(5.0)
            else:
                scores.append(-2.0)
        return scores


SAMPLE_CHUNKS = [
    {
        "chunk_id": "c1",
        "paper_name": "p1",
        "page_number": 1,
        "chunk_index": 0,
        "text": "General introduction without exact answer.",
        "rrf_score": 0.03,
    },
    {
        "chunk_id": "c2",
        "paper_name": "p1",
        "page_number": 3,
        "chunk_index": 0,
        "text": "Table 1 lists Service Issue, Environment Issue, Script Defect, Tool Defect.",
        "rrf_score": 0.01,
    },
    {
        "chunk_id": "c3",
        "paper_name": "p2",
        "page_number": 2,
        "chunk_index": 1,
        "text": "Another relevant paragraph for the query.",
        "rrf_score": 0.02,
    },
]


def test_reranker_sorts_by_score_and_preserves_metadata():
    reranker = CrossEncoderReranker(model=FakeCrossEncoder())
    results = reranker.rerank("fault categories", SAMPLE_CHUNKS, top_k=2)

    assert len(results) == 2
    assert results[0]["chunk_id"] == "c2"
    assert results[0]["rerank_score"] == pytest.approx(9.5)
    assert results[0]["paper_name"] == "p1"
    assert results[0]["page_number"] == 3
    assert results[0]["rrf_score"] == 0.01
    assert results[1]["chunk_id"] == "c3"


def test_reranker_handles_empty_inputs():
    reranker = CrossEncoderReranker(model=FakeCrossEncoder())
    assert reranker.rerank("fault categories", [], top_k=5) == []
    assert reranker.rerank("   ", SAMPLE_CHUNKS, top_k=5) == []


@pytest.mark.parametrize("bad_top_k", [0, -1, True, False, 1.5, "5"])
def test_reranker_invalid_top_k_raises(bad_top_k):
    reranker = CrossEncoderReranker(model=FakeCrossEncoder())
    with pytest.raises(ValueError, match="top_k must be a positive integer"):
        reranker.rerank("fault categories", SAMPLE_CHUNKS, top_k=bad_top_k)


def test_hybrid_plus_real_cross_encoder_promotes_table1():
    retriever = HybridRetriever("data/processed/chunks.csv")
    reranker = CrossEncoderReranker("cross-encoder/ms-marco-MiniLM-L-6-v2")

    # 1. Focused fault-category query promotes Table 1 (p3_c0) into top-5
    focused_q = (
        "What are the four fault categories in Fault Diagnosis for Test Alarms "
        "in Microservices?"
    )
    focused_cands = retriever.retrieve(focused_q, top_k=20)
    focused_top5 = reranker.rerank(focused_q, focused_cands, top_k=5)
    assert len(focused_top5) == 5
    assert "3663529.3663833_p3_c0" in [c["chunk_id"] for c in focused_top5]

    # 2. Broad paper-titled query filters out distractor papers from top-5
    broad_q = (
        "According to 'Fault Diagnosis for Test Alarms in Microservices "
        "through Multi-source Data', what are the main categories of test "
        "failure causes and how does the study distinguish them?"
    )
    broad_cands = retriever.retrieve(broad_q, top_k=20)
    broad_top5 = reranker.rerank(broad_q, broad_cands, top_k=5)
    assert len(broad_top5) == 5
    assert all(c["paper_name"] == "3663529.3663833" for c in broad_top5)
    scores = [c["rerank_score"] for c in broad_top5]
    assert scores == sorted(scores, reverse=True)


def test_reranker_max_per_paper_caps_and_backfills():
    chunks = [
        {"chunk_id": "a1", "paper_name": "p1", "text": "table 1 a1"},
        {"chunk_id": "a2", "paper_name": "p1", "text": "table 1 a2"},
        {"chunk_id": "a3", "paper_name": "p1", "text": "table 1 a3"},
        {"chunk_id": "b1", "paper_name": "p2", "text": "relevant b1"},
        {"chunk_id": "c1", "paper_name": "p3", "text": "other c1"},
    ]
    reranker = CrossEncoderReranker(model=FakeCrossEncoder())
    results = reranker.rerank(
        "fault categories", chunks, top_k=4, max_per_paper=1
    )

    assert len(results) == 4
    assert [r["chunk_id"] for r in results[:3]] == ["a1", "b1", "c1"]
    assert results[3]["chunk_id"] == "a2"


@pytest.mark.parametrize("bad_max", [0, -2, True, False, 1.5, "2"])
def test_reranker_invalid_max_per_paper_raises(bad_max):
    reranker = CrossEncoderReranker(model=FakeCrossEncoder())
    with pytest.raises(ValueError, match="max_per_paper must be a positive integer"):
        reranker.rerank(
            "fault categories", SAMPLE_CHUNKS, top_k=2, max_per_paper=bad_max
        )
