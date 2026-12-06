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
        metadatas: list[dict]
    ):
        self.collection.add(
            ids=ids,
            embeddings=embeddings.tolist(),
            documents=documents,
            metadatas=metadatas
    )

    def search(self, query_embedding, top_k: int = 5):
        return self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=top_k
    )