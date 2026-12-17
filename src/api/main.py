import json
from functools import lru_cache
from pathlib import Path
import time

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from pydantic import BaseModel, Field, field_validator
import requests

from src.rag.rag_pipeline import RAGPipeline


PROJECT_ROOT = Path(__file__).resolve().parents[2]

CHUNKS_PATH = PROJECT_ROOT / "data/processed/chunks.csv"
PAPER_METADATA_PATH = PROJECT_ROOT / "data/processed/paper_metadata.json"

MODEL_NAME = "llama3.2:3b"
OLLAMA_TAGS_URL = "http://localhost:11434/api/tags"


app = FastAPI(title="Local Research Intelligence Assistant API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@lru_cache(maxsize=1)
def get_pipeline() -> RAGPipeline:
    return RAGPipeline(
        chunks_path=str(CHUNKS_PATH),
        model_name=MODEL_NAME,
    )


def load_paper_metadata() -> dict:
    if not PAPER_METADATA_PATH.exists():
        return {}

    try:
        with open(PAPER_METADATA_PATH, "r", encoding="utf-8") as file:
            return json.load(file)

    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=500,
            detail="Paper metadata file contains invalid JSON.",
        ) from exc


def get_paper_title(paper_name: str, metadata: dict) -> str:
    paper_info = metadata.get(paper_name, {})

    return paper_info.get(
        "paper_title",
        paper_name.replace("_", " ")
    )


def is_ollama_available() -> bool:
    try:
        response = requests.get(OLLAMA_TAGS_URL, timeout=2)
        return response.status_code == 200

    except requests.exceptions.RequestException:
        return False


class AskRequest(BaseModel):
    question: str = Field(..., max_length=2000)
    top_k: int = Field(8, ge=1, le=20)

    @field_validator("question")
    @classmethod
    def validate_question_not_blank(cls, value: str) -> str:
        stripped = value.strip()

        if not stripped:
            raise ValueError("Question must not be blank.")

        return stripped


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "ollama_available": is_ollama_available(),
        "model": MODEL_NAME,
    }


@app.get("/api/papers")
def list_papers() -> list[dict]:

    if not CHUNKS_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail=f"Chunks file not found: {CHUNKS_PATH}",
        )

    metadata = load_paper_metadata()

    df = pd.read_csv(CHUNKS_PATH)

    grouped = (
        df.groupby("paper_name", as_index=False)
        .agg(
            page_count=("page_number", "nunique"),
            chunk_count=("chunk_id", "count"),
        )
        .sort_values("paper_name")
    )

    papers = []

    for row in grouped.to_dict(orient="records"):

        paper_name = str(row["paper_name"])

        papers.append({
            "paper_name": paper_name,
            "paper_title": get_paper_title(
                paper_name,
                metadata
            ),
            "page_count": int(row["page_count"]),
            "chunk_count": int(row["chunk_count"]),
        })

    return papers


@app.post("/api/ask")
def ask_question(
    req: AskRequest,
    pipeline: RAGPipeline = Depends(get_pipeline),
) -> dict:

    start_time = time.perf_counter()

    try:
        result = pipeline.answer_question(
            req.question,
            top_k=req.top_k
        )

    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=(
                "Ollama is not reachable. Start it with `ollama serve` "
                f"and make sure `{MODEL_NAME}` is pulled."
            ),
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc)
        ) from exc

    metadata = load_paper_metadata()

    # Add readable paper titles to retrieved source metadata.
    sources = []

    for source in result["sources"]:

        source_with_title = source.copy()

        source_with_title["paper_title"] = get_paper_title(
            source["paper_name"],
            metadata
        )

        sources.append(source_with_title)

    latency_ms = round(
        (time.perf_counter() - start_time) * 1000,
        1
    )

    return {
        "question": result["question"],
        "answer": result["answer"],
        "context_sufficient": result["context_sufficient"],
        "sources": sources,
        "top_k": req.top_k,
        "latency_ms": latency_ms,
    }