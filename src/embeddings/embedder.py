from sentence_transformers import SentenceTransformer


class Embedder:

    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model = SentenceTransformer(model_name)

    def embed_text(self, text: str):
        return self.model.encode(
            text,
            convert_to_numpy=True
        )

    def embed_texts(
        self,
        texts: list[str],
        batch_size: int = 32,
        show_progress_bar: bool = True
    ):
        if not texts:
            raise ValueError("Cannot generate embeddings for an empty text list.")

        if batch_size <= 0:
            raise ValueError("batch_size must be greater than zero.")

        return self.model.encode(
            texts,
            batch_size=batch_size,
            show_progress_bar=show_progress_bar,
            convert_to_numpy=True
        )