# backend/models/article.py
from pydantic import BaseModel, HttpUrl
from typing import Optional


class Article(BaseModel):
    title: str
    description: Optional[str] = None
    source: Optional[str] = None
    url: HttpUrl
    published_at: Optional[str] = None
