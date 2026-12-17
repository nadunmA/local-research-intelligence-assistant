# Research Intelligence Assistant — Frontend

React + Vite + Tailwind CSS v4 web interface for the Local Research Intelligence Assistant.

## Running Locally

1. **Start Ollama** (ensure `llama3.2:3b` is pulled):
   ```bash
   ollama serve
   ```

2. **Start the FastAPI backend** from the **project root** (with `.venv` activated):
   ```bash
   uvicorn src.api.main:app --reload --port 8000
   ```

3. **Start the frontend dev server**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

> Note: The first question after starting the backend may take a few seconds while the embedding model, ChromaDB store, and BM25 index initialize lazily.
