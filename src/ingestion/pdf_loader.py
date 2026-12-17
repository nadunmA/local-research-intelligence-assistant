from collections import Counter
from pathlib import Path
import re

import pymupdf


def _normalize_header_line(line: str) -> str:
    without_digits = re.sub(r"\d+", "", line.lower())
    return re.sub(r"\s+", " ", without_digits).strip()


def _strip_repeated_running_headers(pages: list[dict]) -> list[dict]:
    """Remove repeated running header lines on pages >= 2 within a single PDF."""
    first_lines: list[tuple[int, str, str]] = []
    counts: Counter[str] = Counter()

    for idx, page in enumerate(pages):
        if page["page_number"] < 2:
            continue
        lines = page["text"].splitlines()
        first_non_empty_idx = next(
            (i for i, ln in enumerate(lines) if ln.strip()),
            None,
        )
        if first_non_empty_idx is None:
            continue
        raw_first = lines[first_non_empty_idx].strip()
        if len(raw_first) > 140:
            continue
        norm = _normalize_header_line(raw_first)
        if norm:
            counts[norm] += 1
            first_lines.append((idx, norm, raw_first))

    repeated = {norm for norm, cnt in counts.items() if cnt >= 3}
    if not repeated:
        return pages

    for idx, norm, _ in first_lines:
        if norm not in repeated:
            continue
        lines = pages[idx]["text"].splitlines()
        first_non_empty_idx = next(
            (i for i, ln in enumerate(lines) if ln.strip()),
            None,
        )
        if first_non_empty_idx is not None:
            remaining = lines[first_non_empty_idx + 1 :]
            pages[idx]["text"] = "\n".join(remaining).lstrip("\n")

    return [p for p in pages if p["text"].strip()]


def extract_pdf_text(pdf_path: str) -> list[dict]:
    documents = []
    pdf_file = Path(pdf_path)

    with pymupdf.open(pdf_file) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text")

            if text.strip():
                documents.append({
                    "paper_name": pdf_file.stem,
                    "page_number": page_number,
                    "text": text,
                })

    return _strip_repeated_running_headers(documents)


def load_all_papers(papers_directory: str) -> list[dict]:
    all_documents = []
    pdf_files = sorted(Path(papers_directory).glob("*.pdf"))

    for pdf_file in pdf_files:
        pages = extract_pdf_text(str(pdf_file))
        all_documents.extend(pages)

    return all_documents
