# backend/agent/agent_services.py
from typing import List
from backend.services.news_ingestion import fetch_news
from backend.ml.verification import verify_article


async def run_agent(keywords: List[str]):
    """
    Phase-1 Agent:
    - Fetch news
    - Verify using ML
    - Return structured results
    """
    articles = await fetch_news(keywords)

    verified_results = []

    for article in articles:
        # Convert Article (Pydantic) → dict
        article_dict = article.model_dump()

        text = f"{article_dict.get('title', '')} {article_dict.get('description', '')}"

        label, confidence = verify_article(text)

        article_dict["verification"] = {
            "label": label,
            "confidence": round(confidence, 2),
        }

        verified_results.append(article_dict)

    return {
        "keywords": keywords,
        "results": verified_results
    }


# # backend/agent/agent_services.py
# from typing import List
# from backend.services.news_ingestion import fetch_news
# from backend.ml.verification import verify_article

# async def run_agent(keywords: List[str]):
#     articles = await fetch_news(keywords)

#     verified_results = []

#     for article in articles:
#         # Convert Article (Pydantic) → dict
#         article_dict = article.model_dump()

#         text = f"{article_dict.get('title', '')} {article_dict.get('description', '')}"

#         label, confidence = verify_article(text)

#         article_dict["verification"] = {
#             "label": label,
#             "confidence": round(confidence, 2),
#         }

#         verified_results.append(article_dict)

#     return {
#         "keywords": keywords,
#         "results": verified_results
#     }
