# backend/agent/agent_llm.py
import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI

load_dotenv()


def get_llm():
    """
    Returns a configured Mistral LLM instance
    """
    api_key = os.getenv("MISTRAL_API_KEY")
    if not api_key:
        raise ValueError("MISTRAL_API_KEY not found in environment")

    return ChatMistralAI(
        model="mistral-small",
        temperature=0.2,
        mistral_api_key=api_key
    )


# =====================================================
# ✅ RAG-COMPATIBLE RESPONSE GENERATOR
# =====================================================
def generate_response(prompt: str) -> str:
    """
    Used by RAG pipeline to generate final answers.
    """
    try:
        llm = get_llm()
        response = llm.invoke(prompt)
        return response.content
    except Exception as e:
        return f"LLM error: {str(e)}"


# import os
# from dotenv import load_dotenv
# from langchain_mistralai import ChatMistralAI

# load_dotenv()

# def get_llm():
#     api_key = os.getenv("MISTRAL_API_KEY")
#     if not api_key:
#         raise ValueError("MISTRAL_API_KEY not found")

#     return ChatMistralAI(
#         model="mistral-small",
#         temperature=0.2,
#         mistral_api_key=api_key
#     )
# # =====================================================
# # ✅ WRAPPER FOR RAG PIPELINE (DO NOT BREAK OLD CODE)
# # =====================================================
# def generate_response(prompt: str) -> str:
#     """
#     Lightweight wrapper used by RAG.
#     Uses the same LLM logic as agent system.
#     """
#     try:
#         # If you already have a lower-level LLM call, use it here
#         from backend.agent.agent_services import call_llm

#         return call_llm(prompt)

#     except Exception as e:
#         return f"LLM error: {str(e)}"

