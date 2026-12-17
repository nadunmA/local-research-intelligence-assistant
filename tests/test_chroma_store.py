import pandas as pd
from src.embeddings.embedder import Embedder
from src.vector_store.chroma_store import ChromaStore


def test_store_chunks():
    df = pd.read_csv("data/processed/chunks.csv")

    embedder = Embedder()
    store = ChromaStore()

    texts = df["text"].tolist()
    embeddings = embedder.embed_texts(texts)

    ids = df["chunk_id"].astype(str).tolist()

    metadatas = df[["paper_name", "page_number", "chunk_index"]].to_dict(
        orient="records"
    )

    store.add_documents(
        ids=ids,
        embeddings=embeddings,
        documents=texts,
        metadatas=metadatas,
    )
    store.delete_stale_documents(set(ids))

    assert store.collection.count() == len(df)
