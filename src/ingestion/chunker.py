def chunk_text(
    text: str, 
    chunk_size: int = 250, 
    overlap: int = 40
)   -> list[str]:
    
    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("overlap must be between 0 and chunk_size")
    
    words = text.split()
    chunks = []
    start = 0

    while start < len(words):
        end = start + chunk_size

        chunk = " ".join(words[start:end])
        chunks.append(chunk)

        if end >= len(words):
            break

        start += chunk_size - overlap

    return chunks


def build_chunks(
    pages: list[dict], 
    chunk_size: int = 250, 
    overlap: int = 40
)   -> list[dict]:

    from src.ingestion.text_cleaner import clean_text

    all_chunks = []

    for page in pages:
        cleaned = clean_text(page["text"])

        page_chunks = chunk_text(
            cleaned, 
            chunk_size=chunk_size,
            overlap=overlap
        )

        for idx, text_chunk in enumerate(page_chunks):
            all_chunks.append({
                "chunk_id": f"{page['paper_name']}_p{page['page_number']}_c{idx}",
                "paper_name": page["paper_name"],
                "page_number": page["page_number"],
                "chunk_index": idx,
                "text": text_chunk,
            })

    return all_chunks

