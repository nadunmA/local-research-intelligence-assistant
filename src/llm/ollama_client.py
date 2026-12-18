import requests

class OllamaClient:

    def __init__(
        self,
        model_name: str = "llama3.2:3b",
        base_url: str = "http://localhost:11434"
    ):

        self.model_name = model_name
        self.api_url = f"{base_url.rstrip('/')}/api/chat"

    def generate(
        self,
        prompt: str,
        temperature: float = 0.0,
        num_ctx: int = 4096,
        repeat_penalty: float = 1.15,
    ) -> str:

        payload = {
            "model": self.model_name,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "stream": False,
            "options": {
                "temperature": temperature,
                "num_ctx": num_ctx,
                "repeat_penalty": repeat_penalty
            }
        }

        try:
            response = requests.post(
                self.api_url,
                json=payload,
                timeout=120
            )

            response.raise_for_status()

            data = response.json()

        except requests.exceptions.RequestException as error:
            raise RuntimeError(
                f"Failed to communicate with Ollama: {error}"
            ) from error

        answer = data.get("message", {}).get("content")

        if not answer:
            raise ValueError("Ollama returned an empty response")

        return answer.strip()