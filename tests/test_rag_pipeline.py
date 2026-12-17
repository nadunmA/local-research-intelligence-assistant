import json

from src.rag.rag_pipeline import RAGPipeline


def load_dataset():
    with open(
        "evaluation/evaluation_dataset.json",
        "r",
        encoding="utf-8"
    ) as file:
        return json.load(file)


def test_answerable_question_has_sufficient_context():

    pipeline = RAGPipeline(
        chunks_path="data/processed/chunks.csv"
    )

    question = "What are the limitations of automated program repair agents?"

    result = pipeline.answer_question(
        question,
        top_k=5
    )

    assert result["context_sufficient"] is True
    assert isinstance(result["answer"], str)
    assert len(result["answer"]) > 0
    assert len(result["sources"]) > 0

    print("\nGenerated Answer:")
    print(result["answer"])


def test_unanswerable_questions_are_rejected():

    dataset = load_dataset()

    unanswerable_questions = [
        item for item in dataset
        if item["answerable"] is False
    ]

    pipeline = RAGPipeline(
        chunks_path="data/processed/chunks.csv"
    )

    for item in unanswerable_questions:

        result = pipeline.answer_question(
            item["question"],
            top_k=5
        )

        print(f"\nQuestion: {item['question_id']}")
        print("Context sufficient:", result["context_sufficient"])

        assert result["context_sufficient"] is False, (
            f'{item["question_id"]} was incorrectly accepted'
        )
