from datetime import datetime
import uuid

from backend.rag.embedder import Embedder
from backend.rag.vector_store import VectorStore
from backend.rag.retriever import Retriever
from backend.ml.verification import verify_news
from backend.services.news_ingestion import fetch_news
from backend.agent.agent_llm import generate_response
from backend.rag.logger import get_logger
from backend.agent.query_optimizer import extract_search_keywords

logger = get_logger("RAG_PIPELINE")


class RAGPipeline:
    def __init__(self):
        self.embedder = Embedder()
        self.vector_store = VectorStore()
        self.retriever = Retriever(self.vector_store.table)

    # ---------------------------------------------------
    # LIVE INGESTION
    # ---------------------------------------------------
    def _ingest_live_news(self, search_query: str) -> int:
        logger.info(f"Live ingestion triggered for: {search_query}")

        # 🔹 Try fetch with optimized query
        articles = fetch_news([search_query])
        logger.info(f"Fetched {len(articles)} articles")

        # 🔹 Fallback: try raw query if empty
        if not articles:
            logger.warning("No articles fetched. Retrying with raw query.")
            articles = fetch_news([search_query])

        if not articles:
            logger.error("Still no articles fetched.")
            return 0

        verified_articles = verify_news(articles)
        logger.info(f"{len(verified_articles)} articles passed verification")

        if not verified_articles:
            logger.warning("All articles filtered by verification.")
            return 0

        records = []

        for article in verified_articles:
            text = f"{article.get('title','')} {article.get('description','')}"

            records.append({
                "id": str(uuid.uuid4()),
                "text": text,
                "vector": self.embedder.embed(text)[0],
                "date": datetime.utcnow().isoformat(),
                "source": article.get("source", "unknown"),
                "topic": search_query,
                "ml_confidence": article.get("ml_confidence", 0.0)
            })

        self.vector_store.upsert(records)
        logger.info("VectorDB updated successfully")

        return len(records)

    # ---------------------------------------------------
    # MAIN ANSWER FUNCTION
    # ---------------------------------------------------
    def answer(self, query: str) -> str:
        logger.info(f"User query: {query}")

        # 🔹 Step 1: Optimize query
        optimized_query = extract_search_keywords(query)
        if not optimized_query:
            optimized_query = query

        logger.info(f"Optimized query: {optimized_query}")

        # 🔹 Step 2: Retrieve existing context
        query_vector = self.embedder.embed(optimized_query)[0]
        contexts = self.retriever.retrieve(query_vector)

        # 🔹 Step 3: If no context, ingest live news
        if not contexts:
            logger.warning("No existing context found. Triggering ingestion.")
            ingested = self._ingest_live_news(optimized_query)

            if ingested > 0:
                query_vector = self.embedder.embed(optimized_query)[0]
                contexts = self.retriever.retrieve(query_vector)

        # 🔹 Step 4: If still empty, try raw query ingestion
        if not contexts:
            logger.warning("Retrying ingestion using raw query.")
            ingested = self._ingest_live_news(query)

            if ingested > 0:
                query_vector = self.embedder.embed(query)[0]
                contexts = self.retriever.retrieve(query_vector)

        # 🔹 Step 5: Final fallback
        if not contexts:
            logger.error("No verified news found after all attempts.")
            return (
                "I couldn't retrieve recent verified articles for this query. "
                "Please try a more specific topic (e.g., include country or event name)."
            )

        logger.info(f"Retrieved {len(contexts)} documents")

        prompt = f"""
You are a professional news assistant.
Use ONLY the verified context below.

Context:
{chr(10).join(contexts)}

User Query:
{query}

Provide a clear, factual, concise summary.
"""

        return generate_response(prompt)