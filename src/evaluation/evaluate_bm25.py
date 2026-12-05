import json
from src.retrieval.bm25_retriever import BM25Retriever
from src.evaluation.metrics import recall_at_k


def load_evaluation_dataset(path: str) -> list[dict]:
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def initialize_retriever(chunks_path: str) -> BM25Retriever:
    return BM25Retriever(chunks_path)


if __name__ == "__main__":
    dataset = load_evaluation_dataset(
    "evaluation/evaluation_dataset.json"
    )

    retriever = initialize_retriever(
        "data/processed/chunks.csv"
    )

    question = dataset[0]["question"]

    retrieved_chunks = retriever.retrieve(
        question,
        top_k=5
    )

    relevant_df = retriever.df[
        retriever.df["paper_name"].isin(dataset[0]["expected_papers"])
        & retriever.df["page_number"].isin(dataset[0]["expected_pages"])
    ]

    total_relevant_chunks = len(relevant_df)

    print(f"Total relevant chunks: {total_relevant_chunks}")

    recall = recall_at_k(
        retrieved_chunks,
        dataset[0]["expected_papers"],
        dataset[0]["expected_pages"],
        total_relevant_chunks
    )

    print(f"Recall@5: {recall:.2f}")

    print(f"Question: {question}")
    print(f"Retrieved chunks: {len(retrieved_chunks)}")

    for chunk in retrieved_chunks:
        print(
            chunk["chunk_id"],
            chunk["paper_name"],
            chunk["page_number"],
            chunk["score"]
        )

