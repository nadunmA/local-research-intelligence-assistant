import chromadb


class ChromaStore:

    def __init__(self, persist_directory: str = "data/chroma_db"):
        self.client = chromadb.PersistentClient(
            path=persist_directory
        )

        self.collection = self.client.get_or_create_collection(
            name="research_papers"
        )
    
    def add_documents(
        self,
        ids: list[str],
        embeddings,
        documents: list[str],
        metadatas: list[dict],
        batch_size: int = 100
    ):
        total = len(ids)

        for start in range(0, total, batch_size):
            end = start + batch_size

            self.collection.upsert(
                ids=ids[start:end],
                embeddings=embeddings[start:end].tolist(),
                documents=documents[start:end],
                metadatas=metadatas[start:end]
            )

    def search(self, query_embedding, top_k: int = 5):
        return self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=top_k
    )

    def delete_stale_documents(self, valid_ids: set[str]):
        existing = self.collection.get(include=[])
        exisiting_ids = set(existing["ids"])
        stale_ids = list(exisiting_ids - valid_ids)

        if stale_ids:
            self.collection.delete(ids=stale_ids)