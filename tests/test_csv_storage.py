from pathlib import Path

from src.ingestion.pdf_loader import load_all_papers
from src.ingestion.chunker import build_chunks
from src.storage.csv_storage import save_chunks_to_csv


def test_save_chunks_to_csv():

    pages = load_all_papers("data/papers")
    chunks = build_chunks(pages)

    output_path = "data/processed/test_chunks.csv"

    df = save_chunks_to_csv(chunks, output_path)

    assert len(df) == len(chunks)
    assert Path(output_path).exists()
    assert not df.empty

    expected_columns = {
        "chunk_id",
        "paper_name",
        "page_number",
        "chunk_index",
        "text"
    }

    assert expected_columns.issubset(df.columns)