# backend/services/rag_service.py
from backend.rag.rag_pipeline import RAGPipeline

rag_pipeline = RAGPipeline()

def chat_with_news(query: str):
    answer = rag_pipeline.answer(query)
    return {"answer": answer}
