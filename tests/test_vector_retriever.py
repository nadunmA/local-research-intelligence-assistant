from src.retrieval.vector_retriever import VectorRetriever


def test_vector_retriever_returns_top_k_results():

    retriever = VectorRetriever()

    query = "What are the limitations of automated program repair agents?"

    results = retriever.retrieve(query, top_k=5)

    assert len(results) == 5
    assert "chunk_id" in results[0]
    assert "text" in results[0]
    assert "paper_name" in results[0]
    assert "page_number" in results[0]
    assert "score" in results[0]

    for result in results:
        print(
            result["chunk_id"],
            "| Page:", result["page_number"],
            "| Distance:", result["score"]
        )