from sentence_transformers import SentenceTransformer

class Embedder:
    def __init__(self):
        # Lightweight, reliable embedding model
        self.model = SentenceTransformer("all-MiniLM-L6-v2")

    def embed(self, texts):
        """
        Accepts a string or list of strings
        Returns list of vectors
        """
        if isinstance(texts, str):
            texts = [texts]

        embeddings = self.model.encode(
            texts,
            show_progress_bar=False
        )

        return embeddings.tolist()
