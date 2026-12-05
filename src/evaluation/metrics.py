from src.retrieval.bm25_retriever import BM25Retriever

def is_relevant(
    chunk: dict,
    expected_papers: list,
    expected_pages: list
) -> bool:

    return (
        chunk["paper_name"] in expected_papers
        and chunk["page_number"] in expected_pages
    )
    

def recall_at_k(
    retrieved_chunks: list[dict],
    expected_papers: list,
    expected_pages: list,
    total_relevant_chunks: int
) -> float:

    if total_relevant_chunks == 0:
        return 0.0

    relevant_retrieved = sum(
        1
        for chunk in retrieved_chunks
        if is_relevant(chunk, expected_papers, expected_pages)
    )

    return relevant_retrieved / total_relevant_chunks