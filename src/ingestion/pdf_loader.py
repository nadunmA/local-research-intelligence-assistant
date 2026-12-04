import pymupdf
from pathlib import Path

def extract_pdf_text(pdf_path: str) -> list[dict]:
    documents = []
    pdf_file = Path(pdf_path)

    with pymupdf.open(pdf_file) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text", sort=True)

            if text.strip():
                documents.append({
                    "paper_name": pdf_file.stem,
                    "page_number": page_number,
                    "text": text
                })
    
    return documents


def load_all_papers(papers_directory: str) -> list[dict]:
    all_documents = []
    pdf_files = sorted(Path(papers_directory).glob("*.pdf"))

    for pdf_file in pdf_files:
        pages = extract_pdf_text(str(pdf_file))
        all_documents.extend(pages)

    return all_documents 