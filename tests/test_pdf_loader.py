from src.ingestion.pdf_loader import load_all_papers
from src.ingestion.text_cleaner import clean_text


pages = load_all_papers("data/papers")

print(f"Total pages extracted: {len(pages)}")

for page in pages[:3]:
    cleaned = clean_text(page["text"])
    print("\nPaper:", page["paper_name"])
    print("Page:", page["page_number"])
    print("Cleaned preview:", cleaned[:300])