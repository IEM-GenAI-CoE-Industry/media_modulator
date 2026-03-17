import lancedb
import pandas as pd
from pathlib import Path

# Must match SentenceTransformer dimension
EMBEDDING_DIM = 384


class VectorStore:
    def __init__(self, db_path="backend/data/lancedb"):
        Path(db_path).mkdir(parents=True, exist_ok=True)
        self.db = lancedb.connect(db_path)

        if "news" not in self.db.table_names():
            # 🔑 Bootstrap row so LanceDB knows vector type
            bootstrap_df = pd.DataFrame([{
                "id": "bootstrap",
                "text": "",
                "vector": [0.0] * EMBEDDING_DIM,
                "date": "",
                "source": "",
                "topic": "",
                "country": "",
                "ml_confidence": 0.0
            }])

            self.table = self.db.create_table(
                "news",
                data=bootstrap_df
            )
        else:
            self.table = self.db.open_table("news")

    def upsert(self, records: list):
        if not records:
            return

        df = pd.DataFrame(records)
        self.table.add(df)
