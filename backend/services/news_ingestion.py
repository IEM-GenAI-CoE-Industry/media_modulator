# backend/services/news_ingestion.py

import os
from typing import List
import httpx
from fastapi import HTTPException
from backend.models.article import Article
import logging

logger = logging.getLogger("media_modulator.news")

NEWSDATA_BASE_URL = "https://newsdata.io/api/1/news"

VALID_CATEGORIES = {
    "business",
    "entertainment",
    "environment",
    "food",
    "health",
    "politics",
    "science",
    "sports",
    "technology",
    "top",
    "world",
}


def fetch_news(keywords: List[str]) -> List[Article]:
    api_key = os.getenv("NEWSDATA_API_KEY")

    if not api_key:
        raise HTTPException(status_code=500, detail="News service not configured")

    if not keywords:
        return []

    query_text = keywords[0].strip().lower()

    def call_api(params):
        try:
            with httpx.Client(timeout=10.0) as client:
                response = client.get(NEWSDATA_BASE_URL, params=params)

            if response.status_code != 200:
                logger.warning(f"API returned {response.status_code}")
                return []

            data = response.json()
            return data.get("results", [])

        except Exception as e:
            logger.error(f"News API error: {str(e)}")
            return []

    results = []

    # --------------------------------------------------
    # Strategy 1: Category match (if detected)
    # --------------------------------------------------
    matched_category = None
    for category in VALID_CATEGORIES:
        if category in query_text:
            matched_category = category
            break

    if matched_category:
        logger.info(f"Trying category search: {matched_category}")
        results = call_api({
            "apikey": api_key,
            "category": matched_category,
            "language": "en",
            "size": 10,
        })

    # --------------------------------------------------
    # Strategy 2: Full-text search
    # --------------------------------------------------
    if not results:
        logger.info("Trying full-text search")
        results = call_api({
            "apikey": api_key,
            "q": query_text,
            "language": "en",
            "size": 10,
        })

    # --------------------------------------------------
    # Strategy 3: Title-only match (stronger relevance)
    # --------------------------------------------------
    if not results:
        logger.info("Trying title-only search")
        results = call_api({
            "apikey": api_key,
            "qInTitle": query_text,
            "language": "en",
            "size": 10,
        })

    # --------------------------------------------------
    # Strategy 4: Clean generic words and retry
    # --------------------------------------------------
    if not results:
        logger.info("Trying cleaned query search")
        cleaned_query = (
            query_text
            .replace("latest", "")
            .replace("news", "")
            .replace("update", "")
            .replace("today", "")
            .strip()
        )

        if cleaned_query and cleaned_query != query_text:
            results = call_api({
                "apikey": api_key,
                "q": cleaned_query,
                "language": "en",
                "size": 10,
            })

    # --------------------------------------------------
    # Strategy 5: Final fallback – top headlines
    # --------------------------------------------------
    if not results:
        logger.info("Falling back to top headlines")
        results = call_api({
            "apikey": api_key,
            "category": "top",
            "language": "en",
            "size": 10,
        })

    # --------------------------------------------------
    # Convert to Article objects
    # --------------------------------------------------
    articles: List[Article] = []

    for item in results:
        if not item.get("title") or not item.get("link"):
            continue

        articles.append(
            Article(
                title=item.get("title"),
                description=item.get("description"),
                source=item.get("source_id"),
                url=item.get("link"),
                published_at=item.get("pubDate"),
            )
        )

        if len(articles) >= 10:
            break

    logger.info(f"Returning {len(articles)} articles")

    return articles