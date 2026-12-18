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
        max_per_paper: int | None = None,
    ) -> list[dict]:
        """Score and return up to top_k chunks sorted by descending rerank score."""
        if isinstance(top_k, bool) or not isinstance(top_k, int) or top_k <= 0:
            raise ValueError("top_k must be a positive integer")

        if max_per_paper is not None and (
            isinstance(max_per_paper, bool)
            or not isinstance(max_per_paper, int)
            or max_per_paper <= 0
        ):
            raise ValueError("max_per_paper must be a positive integer")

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

        if max_per_paper is None:
            return scored_chunks[:top_k]

        selected: list[dict] = []
        overflow: list[dict] = []
        paper_counts: dict[str, int] = {}

        for chunk in scored_chunks:
            paper = str(chunk.get("paper_name", ""))
            if paper_counts.get(paper, 0) < max_per_paper:
                selected.append(chunk)
                paper_counts[paper] = paper_counts.get(paper, 0) + 1
                if len(selected) == top_k:
                    return selected
            else:
                overflow.append(chunk)

        if len(selected) < top_k:
            selected.extend(overflow[: top_k - len(selected)])

        return selected
