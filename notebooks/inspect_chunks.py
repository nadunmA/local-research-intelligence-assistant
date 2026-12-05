from src.ingestion.pdf_loader import load_all_papers
from src.ingestion.chunker import build_chunks
from src.storage.csv_storage import save_chunks_to_csv

pages = load_all_papers("data/papers")

chunks = build_chunks(pages)

df = save_chunks_to_csv(
    chunks,
    "data/processed/chunks.csv"
)

print("Total pages:", len(pages))
print("Total chunks:", len(chunks))
print("\nChunks per paper:")
print(df.groupby("paper_name").size())