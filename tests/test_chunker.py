from src.ingestion.chunker import chunk_text


def test_chunk_text_overlap():
    sample = " ".join([f"word{i}" for i in range(600)])
    chunks = chunk_text(sample, chunk_size=250, overlap=40)

    assert len(chunks) == 3

    chunk0_words = chunks[0].split()
    chunk1_words = chunks[1].split()
    chunk2_words = chunks[2].split()

    assert len(chunk0_words) == 250
    assert len(chunk1_words) == 250
    assert len(chunk2_words) == 180

    # Verify the 40-word overlap between Chunk 0 and Chunk 1
    assert chunk0_words[-40:] == chunk1_words[:40]


def test_chunk_text_empty():
    assert chunk_text("") == []