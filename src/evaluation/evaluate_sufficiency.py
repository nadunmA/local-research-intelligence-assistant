import json

from src.rag.rag_pipeline import RAGPipeline


def load_evaluation_dataset(path: str) -> list[dict]:
    with open(path, "r", encoding="utf-8") as file:
        return json.load(file)


def safe_divide(numerator: int, denominator: int) -> float:
    if denominator == 0:
        return 0.0

    return numerator / denominator


def debug_classification_error(
    item: dict,
    result: dict,
    error_type: str,
) -> None:

    print("\n" + "=" * 80)
    print(f"{error_type}: {item['question_id']}")
    print("=" * 80)

    print("\nQuestion:")
    print(item["question"])

    print("\nExpected answerability:")
    print(item["answerable"])

    print("\nPredicted answerability:")
    print(result["context_sufficient"])

    expected_papers = set(item.get("expected_papers", []))
    expected_pages = set(item.get("expected_pages", []))

    print("\nExpected papers:")
    print(sorted(expected_papers))

    print("\nExpected pages:")
    print(sorted(expected_pages))

    print("\nRetrieved Sources:")

    if not result["sources"]:
        print("No sources retrieved.")

    for source in result["sources"]:

        paper_name = source["paper_name"]
        page_number = source["page_number"]

        paper_match = paper_name in expected_papers
        page_match = page_number in expected_pages

        exact_match = paper_match and page_match

        print("\n" + "-" * 60)

        print("Source ID:", source["source_id"])
        print("Paper:", paper_name)
        print("Page:", page_number)
        print("Chunk:", source["chunk_id"])

        print("Expected paper match:", paper_match)
        print("Expected page match:", page_match)
        print("Exact paper + page match:", exact_match)

        print("\nRetrieved text:")
        print(source["text"][:700])

    print("\nGenerated response:")
    print(result["answer"])

    print("\n" + "=" * 80)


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

        # Debug classification errors only.
        if expected != predicted:

            error_type = (
                "FALSE NEGATIVE"
                if expected and not predicted
                else "FALSE POSITIVE"
            )

            debug_classification_error(
                item=item,
                result=result,
                error_type=error_type,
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