from src.retrieval.bm25_retriever import BM25Retriever
from src.retrieval.vector_retriever import VectorRetriever


class HybridRetriever:

    def __init__(self, chunks_path: str, rrf_k: int = 60):

        self.bm25_retriever = BM25Retriever(chunks_path)
        self.vector_retriever = VectorRetriever()
        self.rrf_k = rrf_k

    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:

        candidate_k = max(40, top_k * 8)

        bm25_results = self.bm25_retriever.retrieve(
            query,
            top_k=candidate_k
        )

        vector_results = self.vector_retriever.retrieve(
            query,
            top_k=candidate_k
        )

        rrf_scores = {}
        chunk_lookup = {}

        rankings = [bm25_results, vector_results]

        for ranking in rankings:
            for rank, chunk in enumerate(ranking, start=1):

                chunk_id = chunk["chunk_id"]

                score = 1 / (self.rrf_k + rank)

                rrf_scores[chunk_id] = (
                    rrf_scores.get(chunk_id, 0) + score
                )

                chunk_lookup[chunk_id] = chunk

        ranked_ids = sorted(
            rrf_scores,
            key=lambda chunk_id: rrf_scores[chunk_id],
            reverse=True
        )[:top_k]

        results = []

        for chunk_id in ranked_ids:
            result = chunk_lookup[chunk_id].copy()
            result["rrf_score"] = rrf_scores[chunk_id]
            results.append(result)

        return results
