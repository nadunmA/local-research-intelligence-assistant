from pathlib import Path
import os
import pandas as pd

from src.ingestion.pdf_loader import load_all_papers
from src.ingestion.chunker import build_chunks
from src.storage.csv_storage import save_chunks_to_csv
from src.embeddings.embedder import Embedder
from src.vector_store.chroma_store import ChromaStore


PAPERS_DIR = "data/papers"
CHUNKS_CSV_PATH = "data/processed/chunks.csv"

EMBEDDING_BATCH_SIZE = 100


def _upsert_dataframe_to_chroma(
    df: pd.DataFrame,
    embedder: Embedder,
    store: ChromaStore,
    batch_size: int = EMBEDDING_BATCH_SIZE,
) -> None:

    if batch_size <= 0:
        raise ValueError("Batch size must be greater than zero.")

    total = len(df)

    for start in range(0, total, batch_size):

        batch = df.iloc[start:start + batch_size]

        texts = batch["text"].tolist()

        embeddings = embedder.embed_texts(texts)

        store.add_documents(
            ids=batch["chunk_id"].astype(str).tolist(),
            embeddings=embeddings,
            documents=texts,
            metadatas=batch[
                ["paper_name", "page_number", "chunk_index"]
            ].to_dict(orient="records"),
        )

        processed = min(start + batch_size, total)

        print(f"Indexed {processed}/{total} chunks")


def index_all_papers(
    papers_dir: str = PAPERS_DIR,
    chunks_csv_path: str = CHUNKS_CSV_PATH,
) -> None:

    papers_path = Path(papers_dir)
    csv_path = Path(chunks_csv_path)
    temp_csv_path = csv_path.with_name(csv_path.name + ".tmp")

    if not papers_path.is_dir():
        raise FileNotFoundError(
            f"Papers directory not found: {papers_path}"
        )

    pdf_files = sorted(papers_path.glob("*.pdf"))

    if not pdf_files:
        raise ValueError("No PDF files found.")

    paper_names = [pdf.stem for pdf in pdf_files]

    if len(paper_names) != len(set(paper_names)):
        raise ValueError(
            "Duplicate PDF filename stems detected. "
            "Each PDF must have a unique filename."
        )

    print(f"Found {len(pdf_files)} PDF papers.")

    print("\nLoading PDF documents...")
    pages = load_all_papers(str(papers_path))

    if not pages:
        raise ValueError("No extractable PDF text found.")

    loaded_papers = {page["paper_name"] for page in pages}
    expected_papers = set(paper_names)

    missing_papers = expected_papers - loaded_papers

    if missing_papers:
        raise ValueError(
            f"Could not extract text from: {sorted(missing_papers)}"
        )

    print(f"Successfully extracted text from {len(loaded_papers)} papers.")

    print("\nBuilding overlapping chunks...")
    chunks = build_chunks(pages)

    if not chunks:
        raise ValueError("No chunks generated.")

    df = pd.DataFrame(chunks)

    valid_ids = set(df["chunk_id"].astype(str))

    print(f"Generated {len(df)} chunks.")

    # Save a temporary CSV so the previous CSV remains available
    # if embedding or ChromaDB indexing fails.
    print("\nPreparing CSV data...")
    csv_path.parent.mkdir(parents=True, exist_ok=True)

    save_chunks_to_csv(
        chunks,
        str(temp_csv_path)
    )

    try:
        print("\nLoading embedding model...")
        embedder = Embedder()

        print("\nConnecting to ChromaDB...")
        store = ChromaStore()

        print("\nGenerating embeddings and upserting batches...")

        _upsert_dataframe_to_chroma(
            df=df,
            embedder=embedder,
            store=store,
        )

        print("\nRemoving stale ChromaDB records...")
        store.delete_stale_documents(valid_ids)

        actual_count = store.collection.count()

        if actual_count != len(valid_ids):
            raise RuntimeError(
                f"ChromaDB count mismatch: "
                f"expected {len(valid_ids)}, got {actual_count}"
            )

        # Replace the previous CSV only after successful indexing.
        os.replace(temp_csv_path, csv_path)

    finally:
        if temp_csv_path.exists():
            temp_csv_path.unlink()

    print("\n========== INDEXING SUMMARY ==========")
    print(f"Total PDF papers: {len(pdf_files)}")
    print(f"Papers with extracted text: {len(loaded_papers)}")
    print(f"Pages with extracted text: {len(pages)}")
    print(f"Total chunks: {len(df)}")
    print(f"ChromaDB collection count: {actual_count}")
    print(f"CSV saved to: {csv_path}")

    print("\nChunks per paper:")
    print(df.groupby("paper_name").size().to_string())

    print("\nIndexing completed successfully!")


if __name__ == "__main__":
    index_all_papers()