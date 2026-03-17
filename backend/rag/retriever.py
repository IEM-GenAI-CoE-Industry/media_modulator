class Retriever:
    def __init__(self, table):
        self.table = table

    def retrieve(self, query_vector, top_k=5):
        """
        Explicitly specify the vector column for LanceDB
        """
        results = (
            self.table
            .search(query_vector, vector_column_name="vector")
            .limit(top_k)
            .to_pandas()
        )

        if results.empty:
            return []

        return results["text"].tolist()
