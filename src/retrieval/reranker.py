from sentence_transformers import CrossEncoder


class CrossEncoderReranker:
    """Cross-encoder reranker for joint (query, chunk) relevance scoring."""

    def __init__(
        self,
        model_name: str = "cross-encoder/ms-marco-MiniLM-L-6-v2",
        model=None,
    ) -> None:
        self.model_name = model_name
        self.model = model if model is not None else CrossEncoder(model_name)

    def rerank(
        self,
        query: str,
        chunks: list[dict],
        top_k: int = 5,
    ) -> list[dict]:
        """Score and return up to top_k chunks sorted by descending rerank score."""
        if isinstance(top_k, bool) or not isinstance(top_k, int) or top_k <= 0:
            raise ValueError("top_k must be a positive integer")

        if not chunks or not isinstance(query, str) or not query.strip():
            return []

        pairs = [(query, str(chunk.get("text", ""))) for chunk in chunks]
        scores = self.model.predict(pairs)

        scored_chunks: list[dict] = []
        for chunk, score in zip(chunks, scores):
            reranked = chunk.copy()
            reranked["rerank_score"] = float(score)
            scored_chunks.append(reranked)

        scored_chunks.sort(
            key=lambda item: item["rerank_score"],
            reverse=True,
        )

        return scored_chunks[:top_k]
