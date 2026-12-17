import json

from src.rag.rag_pipeline import RAGPipeline


def load_evaluation_dataset(path: str) -> list[dict]:
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def safe_divide(numerator: int, denominator: int) -> float:
    if denominator == 0:
        return 0.0

    return numerator / denominator


if __name__ == "__main__":

    dataset = load_evaluation_dataset(
        "evaluation/evaluation_dataset.json"
    )

    pipeline = RAGPipeline(
        chunks_path="data/processed/chunks.csv"
    )

    # Confusion matrix counters
    true_positive = 0
    true_negative = 0
    false_positive = 0
    false_negative = 0

    print(f"Total questions: {len(dataset)}")

    for item in dataset:

        result = pipeline.answer_question(
            item["question"],
            top_k=8
        )

        expected = item["answerable"]
        predicted = result["context_sufficient"]

        # Compare prediction with ground truth
        if expected and predicted:
            true_positive += 1
            status = "CORRECT"

        elif not expected and not predicted:
            true_negative += 1
            status = "CORRECT"

        elif not expected and predicted:
            false_positive += 1
            status = "INCORRECT"

        else:
            false_negative += 1
            status = "INCORRECT"

        print(
            f'{item["question_id"]} - '
            f'Expected: {expected} | '
            f'Predicted: {predicted} | '
            f'{status}'
        )

        # Debug q001
        if item["question_id"] == "q001":

            print("\n===== DEBUG q001 =====")

            print("Question:")
            print(item["question"])

            print("\nExpected papers:")
            print(item["expected_papers"])

            print("\nExpected pages:")
            print(item["expected_pages"])

            print("\nRetrieved sources:")

            for source in result["sources"]:
                print(
                    source["paper_name"],
                    "| Page:", source["page_number"],
                    "| Chunk:", source["chunk_id"]
                )

    # Calculate evaluation metrics
    total = len(dataset)

    accuracy = safe_divide(
        true_positive + true_negative,
        total
    )

    precision = safe_divide(
        true_positive,
        true_positive + false_positive
    )

    recall = safe_divide(
        true_positive,
        true_positive + false_negative
    )

    f1_score = safe_divide(
        2 * precision * recall,
        precision + recall
    )

    specificity = safe_divide(
        true_negative,
        true_negative + false_positive
    )

    print("\n===== Context Sufficiency Evaluation =====")

    print(f"True Positives: {true_positive}")
    print(f"True Negatives: {true_negative}")
    print(f"False Positives: {false_positive}")
    print(f"False Negatives: {false_negative}")

    print(f"\nAccuracy: {accuracy * 100:.2f}%")
    print(f"Precision: {precision * 100:.2f}%")
    print(f"Recall: {recall * 100:.2f}%")
    print(f"F1-Score: {f1_score * 100:.2f}%")
    print(f"Specificity: {specificity * 100:.2f}%")
