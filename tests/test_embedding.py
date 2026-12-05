import pandas as pd
from src.embeddings.embedder import Embedder

df = pd.read_csv("data/processed/chunks.csv")

embedder = Embedder()

texts = df["text"].tolist()

embeddings = embedder.embed_texts(texts)

print("Total chunks:", len(texts))
print("Embeddings shape:", embeddings.shape)