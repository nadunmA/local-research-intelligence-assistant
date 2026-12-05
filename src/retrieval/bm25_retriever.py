import re

import pandas as pd
from rank_bm25 import BM25Okapi

class BM25Retriever:

    def __init__(self, chunks_path: str):
        self.df = pd.read_csv(chunks_path)

        self.tokenized_corpus = self.df["text"].apply(
            self.preprocess
        ).tolist()

        self.bm25 = BM25Okapi(self.tokenized_corpus)

    
    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:

        if top_k < 0:
            raise ValueError("top_k cannot be negative")

        tokenized_query = self.preprocess(query)

        tokenized_query = self.preprocess(query)
        if not tokenized_query:
            return []
            
        scores = self.bm25.get_scores(tokenized_query)

        top_indices = sorted(
            range(len(scores)),
            key=lambda i: scores[i],
            reverse=True
        )[:top_k]

        results = []
        for idx in top_indices:
            if scores[idx] > 0:
                row = self.df.iloc[idx].to_dict()
                row["score"] = float(scores[idx])
                results.append(row)

        return results

    @staticmethod
    def preprocess(text : str) -> list[str]:
        clean_text = re.sub(
            r"[^a-zA-Z0-9\s]",
            " ",
            str(text).lower()
        )
        return clean_text.split()