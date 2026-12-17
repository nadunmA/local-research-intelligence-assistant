from src.llm.ollama_client import OllamaClient


def test_ollama_client_generates_response():

    client = OllamaClient()

    prompt = "Explain Retrieval-Augmented Generation in simple words."

    answer = client.generate(prompt)

    assert isinstance(answer, str)
    assert len(answer) > 0

    print("\nLLM Response:")
    print(answer)
