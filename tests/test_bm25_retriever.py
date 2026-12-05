import pytest
from src.retrieval.bm25_retriever import BM25Retriever


CHUNKS_PATH = "data/processed/chunks.csv"


def test_bm25_initialization():
    retriever = BM25Retriever(CHUNKS_PATH)

    assert retriever.bm25 is not None
    assert len(retriever.df) == 278
    assert len(retriever.tokenized_corpus) == 278

def test_retrieve_returns_top_k_results():
    retriever = BM25Retriever(CHUNKS_PATH)

    query = "automated program repair agents"

    results = retriever.retrieve(query, top_k=3)

    assert len(results) == 3
    assert all("score" in result for result in results)
    assert all(result["score"] > 0 for result in results)

def test_results_are_sorted_by_score():
    retriever = BM25Retriever(CHUNKS_PATH)

    results = retriever.retrieve(
        "automated program repair agents",
        top_k=5
    )

    scores = [result["score"] for result in results]

    assert scores == sorted(scores, reverse=True)


def test_empty_query_returns_empty_list():
    retriever = BM25Retriever(CHUNKS_PATH)

    results = retriever.retrieve("")

    assert results == []

def test_negative_top_k_raises_error():
    retriever = BM25Retriever(CHUNKS_PATH)

    with pytest.raises(ValueError):
        retriever.retrieve("automated program repair", top_k=-1)

def test_zero_top_k_returns_empty_list():
    retriever = BM25Retriever(CHUNKS_PATH)

    results = retriever.retrieve(
        "automated program repair",
        top_k=0
    )

    assert results == []

def test_no_matching_query_returns_empty_list():
    retriever = BM25Retriever(CHUNKS_PATH)

    results = retriever.retrieve(
        "xyzabc qwertyuiop nonexistentterm"
    )

    assert results == []

def test_results_contain_required_metadata():
    retriever = BM25Retriever(CHUNKS_PATH)

    results = retriever.retrieve(
        "automated program repair agents",
        top_k=1
    )

    required_fields = [
        "chunk_id",
        "paper_name",
        "page_number",
        "text",
        "score"
    ]

    assert len(results) > 0

    for field in required_fields:
        assert field in results[0]

def test_preprocess_removes_punctuation_and_lowercases():
    tokens = BM25Retriever.preprocess(
        "REST API, Automated Testing!"
    )

    assert tokens == ["rest", "api", "automated", "testing"]