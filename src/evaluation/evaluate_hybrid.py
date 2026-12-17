import json
import pandas as pd

from src.retrieval.hybrid_retriever import HybridRetriever
from src.evaluation.metrics import recall_at_k


def load_evaluation_dataset(path: str) -> list[dict]:
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def load_chunks(path: str) -> pd.DataFrame:
    return pd.read_csv(path)


if __name__ == "__main__":

    dataset = load_evaluation_dataset(
        "evaluation/evaluation_dataset.json"
    )

    chunks_df = load_chunks(
        "data/processed/chunks.csv"
    )

    retriever = HybridRetriever(
        chunks_path="data/processed/chunks.csv"
    )

    answerable_questions = [
        item for item in dataset
        if item["answerable"] is True
    ]

    print(f"Answerable questions: {len(answerable_questions)}")

    recall_scores = []

    for item in answerable_questions:

        question = item["question"]

        retrieved_chunks = retriever.retrieve(
            question,
            top_k=5
        )

        relevant_df = chunks_df[
            chunks_df["paper_name"].isin(item["expected_papers"])
            & chunks_df["page_number"].isin(item["expected_pages"])
        ]

        total_relevant_chunks = len(relevant_df)

        recall = recall_at_k(
            retrieved_chunks,
            item["expected_papers"],
            item["expected_pages"],
            total_relevant_chunks
        )

        recall_scores.append(recall)

        print(
            f'{item["question_id"]} - Recall@5: {recall:.2f}'
        )

    average_recall = sum(recall_scores) / len(recall_scores)

    print(f"\nAverage Recall@5: {average_recall:.4f}")
    print(f"Average Recall@5 (%): {average_recall * 100:.2f}%")
