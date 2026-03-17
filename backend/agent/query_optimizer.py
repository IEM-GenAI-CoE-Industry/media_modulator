# backend/agent/query_optimizer.py

from backend.agent.agent_llm import get_llm

def extract_search_keywords(user_query: str) -> str:
    """
    Uses LLM to extract clean news search keywords.
    """
    llm = get_llm()

    prompt = f"""
You are a news search optimizer.

Extract only the most important searchable keywords from this query.
Remove filler words like:
- latest
- news
- update
- please
- tell me about

Return ONLY the optimized search phrase.
No explanation.

User Query:
{user_query}
"""

    response = llm.invoke(prompt)
    return response.content.strip()