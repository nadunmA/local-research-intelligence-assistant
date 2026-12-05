from pathlib import Path
import pandas as pd

def save_chunks_to_csv(
    chunks: list[dict],
    output_path: str = "data/processed/chunks.csv",

) -> pd.DataFrame:

    Path(output_path).parent.mkdir(
        parents=True,
        exist_ok=True
    )

    df = pd.DataFrame(chunks)
    df.to_csv(output_path, index=False)

    return df