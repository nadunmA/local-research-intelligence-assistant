from src.ingestion.pdf_loader import load_all_papers


pages = load_all_papers("data/papers")

print(f"Total pages extracted: {len(pages)}")

for page in pages[:3]:
    print("\nPaper:", page["paper_name"])
    print("Page:", page["page_number"])
    print("Text preview:", page["text"][:300])