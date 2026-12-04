import re


def clean_text(text: str) -> str:
    # 1. Join hyphenated words broken across lines (e.g., "miside-\nntify" -> "misidentify")
    text = re.sub(r"(\w)-\s*\n\s*(\w)", r"\1\2", text)

    # 2. Normalize 3+ line breaks into a clean double newline (paragraph break)
    text = re.sub(r"\n{3,}", "\n\n", text)

    # 3. Convert single line breaks inside paragraphs into spaces (keep \n\n intact)
    text = re.sub(r"(?<!\n)\n(?!\n)", " ", text)

    # 4. Remove extra spaces and tabs
    text = re.sub(r"[ \t]+", " ", text)

    return text.strip()