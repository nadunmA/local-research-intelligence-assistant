import re


def clean_text(text: str) -> str:
    text = re.sub(r"(\w)-\s*\n\s*(\w)", r"\1\2", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    cleaned_blocks: list[str] = []
    for block in text.split("\n\n"):
        lines = [ln for ln in block.splitlines() if ln.strip()]
        if not lines:
            continue
        if all(ln.lstrip().startswith("|") for ln in lines):
            table_lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in lines]
            cleaned_blocks.append("\n".join(table_lines))
        else:
            prose = re.sub(r"\n", " ", block)
            prose = re.sub(r"[ \t]+", " ", prose).strip()
            if prose:
                cleaned_blocks.append(prose)

    return "\n\n".join(cleaned_blocks).strip()