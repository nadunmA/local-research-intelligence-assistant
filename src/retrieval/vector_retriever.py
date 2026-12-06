from src.embeddings.embedder import Embedder
from src.vector_store.chroma_store import ChromaStore


class VectorRetriever:

    def __init__(self):
        self.embedder = Embedder()
        self.store = ChromaStore()

    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:

        query_embedding = self.embedder.embed_text(query)

        results = self.store.search(
            query_embedding=query_embedding,
            top_k=top_k
        )


        retrieved_chunks = []

        for i in range(len(results["ids"][0])):
            retrieved_chunks.append({
                "chunk_id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "paper_name": results["metadatas"][0][i]["paper_name"],
                "page_number": results["metadatas"][0][i]["page_number"],
                "score": results["distances"][0][i]
            })

        return retrieved_chunks