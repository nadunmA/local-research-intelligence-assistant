
from src.retrieval.hybrid_retriever import HybridRetriever


def test_hybrid_retriever_returns_top_k_results():

    retriever = HybridRetriever(
        chunks_path="data/processed/chunks.csv"
    )

    query = "What are the limitations of automated program repair agents?"

    results = retriever.retrieve(
        query,
        top_k=5
    )

    # Verify number of retrieved results
    assert len(results) == 5

    # Verify required fields
    for result in results:
        assert "chunk_id" in result
        assert "text" in result
        assert "paper_name" in result
        assert "page_number" in result
        assert "rrf_score" in result

    # Verify RRF scores are in descending order
    scores = [result["rrf_score"] for result in results]
    assert scores == sorted(scores, reverse=True)

    # Display retrieved results
    for result in results:
        print(
            result["chunk_id"],
            "| Page:", result["page_number"],
            "| RRF Score:", result["rrf_score"]
        )
