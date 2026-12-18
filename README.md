# Local Research Intelligence Assistant

An evaluation-driven, fully local Retrieval-Augmented Generation (RAG) system for querying academic PDFs with **hybrid retrieval (BM25 + Dense Vector + Reciprocal Rank Fusion)**, a **conservative evidence-sufficiency gate**, and **verifiable inline citations** (`[S1]`, `[S2]`).

All document retrieval, embedding inference, and LLM-based answer generation run locally on consumer hardware (Apple Silicon M2, 8 GB RAM) using Ollama (`llama3.2:3b`), ChromaDB, FastAPI, and React + Vite + Tailwind CSS v4, without relying on external LLM APIs.

---

## Key Engineering Highlights

- **Evaluation-Driven Development:** Measured against a source-validated **35-question ground-truth benchmark** (30 answerable questions across 5 core papers + 5 genuinely unanswerable questions; audited in [`evaluation/ground_truth_validation_report.md`](evaluation/ground_truth_validation_report.md)).
- **Conservative Evidence-Sufficiency Gate:** An LLM-based evidence verifier, configured with `temperature=0.0` and `num_ctx=4096`, checks whether retrieved context contains sufficient evidence before answer synthesis. Across the 35-question benchmark, it achieved **100% precision and 100% specificity**, with zero false positives across all eight evaluated configurations.
- **Comparative Configuration Experiments (`v5` vs `v6` vs `v7`):** Empirically evaluated `qwen2.5:3b` and `cross-encoder/ms-marco-MiniLM-L-6-v2` reranking against the Hybrid RRF baseline on the 18-paper (869-chunk) corpus, retaining **`llama3.2:3b` + Hybrid RRF (`top_k=8`)** after measuring `91.43%` sufficiency accuracy vs. `74.29%` (`v6`) and `77.14%` (`v7`).
- **Structured PDF Ingestion & Grounding:** PyMuPDF Markdown table extraction, column-aware cleaning, and automated repeated running-header stripping across an **18-paper corpus (229 pages, 938 chunks)**, paired with multi-paper diversity capping for cross-paper queries, `repeat_penalty=1.15`, and strict metric-grounding and repetition-control rules designed to reduce cross-dataset metric conflation and repetitive answers.
- **Evidence-First Web UI:** Minimal React interface that separates **cited sources** from **other retrieved chunks**, links inline `[S1]`/`[S2]` chips directly to source excerpts with page numbers, dynamically lists indexed papers, and exposes the evaluation progression.

---

## Screenshots

### Ask — Verified Multi-Source Citations
![Ask — Verified Answer](docs/screenshots/ask-verified.png)

### Ask — Conservative Abstention Gate
![Ask — Safe Abstention](docs/screenshots/ask-abstention.png)

### Papers Library
![Papers Library](docs/screenshots/papers.png)

### Context Sufficiency Evaluation Dashboard
![Evaluation Dashboard](docs/screenshots/evaluation.png)

---

## Architecture

```mermaid
flowchart LR
    A["PDF Papers (data/papers)"] --> B["PDF Loader (Tables + Header Strip) & Chunker"]
    B --> C["Chunks CSV (data/processed/chunks.csv)"]
    B --> D["all-MiniLM-L6-v2 Embeddings"]
    C --> E["BM25 Index"]
    D --> F["ChromaDB Vector Store"]

    Q["User Query"] --> G["Hybrid Retriever (BM25 + Dense + RRF)"]
    E --> G
    F --> G
    G --> R["Multi-Paper Diversity / Optional Cross-Encoder Reranker"]
    R --> S{"Sufficiency Gate (Ollama llama3.2:3b, temp=0)"}
    S -- "NO" --> AB["Safe Abstention (Insufficient Evidence)"]
    S -- "YES" --> GEN["Cited Answer Generation ([S1], [S2])"]
    AB --> API["FastAPI (/api/ask)"]
    GEN --> API
    API --> UI["React + Vite + Tailwind UI"]
```

---

## Context Sufficiency Evaluation & Configuration Experiments

All iterations are evaluated on the same 35-question ground-truth benchmark (`evaluation/evaluation_dataset.json`). Note that `v5`–`v7` were run on the 869-chunk index, whereas `v8` reflects the updated 938-chunk table-aware index and retrieval/prompt updates (so `v8` is not a single-variable controlled ablation against `v5`–`v7`):

| Version | Corpus | Configuration | Sufficiency Accuracy | Precision | Recall | F1-Score | Specificity | FN / FP |
|---|---|---|---:|---:|---:|---:|---:|---:|
| `v1` | 5 papers (278 chunks) | `top_k=5`, strict YES/NO prompt, default temp | 42.86% | 100.0% | 33.33% | 50.00% | 100.0% | 20 / 0 |
| `v2` | 5 papers (278 chunks) | `temperature=0`, `top_k=8`, larger RRF pool, Reason/Verdict parser | 77.14% | 100.0% | 73.33% | 84.62% | 100.0% | 8 / 0 |
| `v3` | 5 papers (278 chunks) | Balanced multi-part sufficiency rules | 94.29% | 100.0% | 93.33% | 96.55% | 100.0% | 2 / 0 |
| `v4` | 18 papers (869 chunks) | Scaled corpus (pre-PDF extraction fix) | 82.86% | 100.0% | 80.00% | 88.89% | 100.0% | 6 / 0 |
| `v5` | 18 papers (869 chunks) | Column-aware PDF fix, header stripping, `num_ctx=4096`, `llama3.2:3b` + Hybrid RRF (`top_k=8`) | 91.43% | 100.0% | 90.00% | 94.74% | 100.0% | 3 / 0 |
| `v6` (config) | 18 papers (869 chunks) | `qwen2.5:3b` + `ms-marco-MiniLM-L-6-v2` reranker (`top_k=5`) — *rejected (title/intro ranking bias)* | 74.29% | 100.0% | 70.00% | 82.35% | 100.0% | 9 / 0 |
| `v7` (config) | 18 papers (869 chunks) | `qwen2.5:3b` + Hybrid RRF (`top_k=8`, no reranker) — *rejected (over-conservative sufficiency gate)* | 77.14% | 100.0% | 73.33% | 84.62% | 100.0% | 8 / 0 |
| **`v8` (current)** | **18 papers (938 chunks)** | **Markdown PDF table extraction, multi-paper diversity cap, `repeat_penalty=1.15`, strict metric grounding (`llama3.2:3b` + Hybrid RRF, `top_k=8`)** | **91.43%** | **100.0%** | **90.00%** | **94.74%** | **100.0%** | **3 / 0** |

> Note: These metrics evaluate binary context-sufficiency classification, not end-to-end answer correctness.

---

## Tech Stack

- **Backend & RAG:** Python 3, FastAPI, Uvicorn, Pydantic
- **PDF Ingestion:** PyMuPDF (`pymupdf`), Markdown table extraction, column-aware cleaning & overlap chunking
- **Retrieval & Embeddings:** `rank-bm25`, `sentence-transformers` (`all-MiniLM-L6-v2`), ChromaDB, Reciprocal Rank Fusion (RRF), optional `CrossEncoderReranker` (`cross-encoder/ms-marco-MiniLM-L-6-v2`)
- **Local LLM:** Ollama (`llama3.2:3b`)
- **Frontend:** React, Vite, Tailwind CSS v4, Lucide icons
- **Testing:** `pytest`, FastAPI `TestClient`

---

## Project Structure

```text
local-research-intelligence-assistant/
├── evaluation/
│   ├── evaluation_dataset.json              # 35-question benchmark (30 answerable, 5 unanswerable)
│   └── ground_truth_validation_report.md    # Source-level PDF audit of all 35 questions
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── components/                      # AskView, AnswerCard, SourceCard, PapersView, EvaluationView
│       ├── data/                            # Evaluation metrics, example prompts, paper helpers
│       └── lib/api.js                       # FastAPI client
├── src/
│   ├── api/main.py                          # FastAPI app (/api/health, /api/papers, /api/ask)
│   ├── embeddings/embedder.py               # SentenceTransformer wrapper (all-MiniLM-L6-v2)
│   ├── evaluation/                          # BM25, Vector, Hybrid, and Sufficiency evaluation scripts
│   ├── ingestion/                           # pdf_loader.py, text_cleaner.py, chunker.py, index_papers.py
│   ├── llm/ollama_client.py                 # Ollama /api/chat client (temperature=0.0, num_ctx=4096, repeat_penalty=1.15)
│   ├── rag/rag_pipeline.py                  # Hybrid retrieval, optional rerank, sufficiency gate, citation generation
│   ├── retrieval/                           # bm25_retriever.py, vector_retriever.py, hybrid_retriever.py, reranker.py
│   ├── storage/csv_storage.py               # Chunk CSV persistence
│   └── vector_store/chroma_store.py         # Batched ChromaDB upsert & stale cleanup
├── tests/                                   # Unit, API, retrieval, reranker, and Ollama integration tests
├── data/                                    # Local PDFs, processed chunks CSV, and ChromaDB (gitignored)
├── pyproject.toml
└── requirements.txt
```

---

## Quick Start

### 1. Clone and set up the Python environment

```bash
git clone https://github.com/nadunmA/local-research-intelligence-assistant.git
cd local-research-intelligence-assistant

python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Pull and start Ollama

```bash
ollama pull llama3.2:3b
ollama serve
```

### 3. Add research PDFs and build the local index

Place your PDF files inside `data/papers/`, then run the indexing pipeline (generates `data/processed/chunks.csv` and `data/chroma_db/`):

```bash
python -m src.ingestion.index_papers
```

*(Optionally add `data/processed/paper_metadata.json` mapping filename stems to custom `paper_title` strings.)*

### 4. Start the FastAPI backend

From the project root with `.venv` activated:

```bash
uvicorn src.api.main:app --reload --port 8000
```

### 5. Start the React frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

> Note: The first request after starting the backend may take a few seconds while `all-MiniLM-L6-v2`, ChromaDB, and the BM25 index initialize.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Returns backend status, Ollama reachability, and active model (`llama3.2:3b`) |
| `GET` | `/api/papers` | Lists indexed papers with resolved titles, page counts, and chunk counts |
| `POST` | `/api/ask` | Accepts `{ "question": "...", "top_k": 8 }` and returns cited answer, sufficiency verdict, sources, and latency |

---

## Running Tests & Evaluations

### Unit & API tests (no live Ollama server required)

```bash
pytest -v tests/test_api.py tests/test_reranker.py tests/test_bm25_retriever.py tests/test_chroma_store.py tests/test_chunker.py tests/test_csv_storage.py tests/test_embedding.py tests/test_hybrid_retriever.py tests/test_pdf_loader.py tests/test_vector_retriever.py
```

### Live Ollama integration tests (`ollama serve` running)

```bash
pytest -v tests/test_ollama_client.py tests/test_rag_pipeline.py
```

### Benchmark evaluation scripts (after indexing)

```bash
# End-to-end context sufficiency benchmark (35 questions)
python -m src.evaluation.evaluate_sufficiency

# Hybrid retrieval Recall@5 benchmark (30 answerable questions)
python -m src.evaluation.evaluate_hybrid
```
