import joblib
from typing import Tuple, List
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

VECTORIZER_PATH = BASE_DIR / "vectorizer.joblib"
MODEL_PATH = BASE_DIR / "model.joblib"

_vectorizer = None
_model = None


def _load_components():
    global _vectorizer, _model

    if _vectorizer is None:
        _vectorizer = joblib.load(VECTORIZER_PATH)

    if _model is None:
        _model = joblib.load(MODEL_PATH)

    return _vectorizer, _model


def verify_article(text: str) -> Tuple[str, float]:
    """
    Returns:
        ("Real", 0.87) or ("Fake", 0.42)
    """
    if not text or not text.strip():
        return ("Unknown", 0.0)

    vectorizer, model = _load_components()

    X = vectorizer.transform([text])
    prediction = model.predict(X)[0]
    probabilities = model.predict_proba(X)[0]

    label = "Real" if prediction == 1 else "Fake"
    confidence = round(float(probabilities[prediction]), 2)

    return label, confidence


# =====================================================
# ✅ WRAPPER FUNCTION REQUIRED BY RAG PIPELINE
# =====================================================
def verify_news(articles: List[dict], threshold: float = 0.5) -> List[dict]:
    """
    Filters and returns ONLY real news articles
    based on ML prediction confidence.
    """
    verified_articles = []

    for article in articles:
        text = (
            article.get("title", "") + " " +
            article.get("description", "")
        ).strip()

        if not text:
            continue

        label, confidence = verify_article(text)

        if label == "Real":
            article["ml_label"] = label
            article["ml_confidence"] = confidence
            verified_articles.append(article)


    return verified_articles


# import os
# import joblib
# from typing import Tuple


# # ----------------------------
# # Load model paths
# # ----------------------------
# BASE_DIR = os.path.dirname(__file__)
# VECTORIZER_PATH = os.path.join(BASE_DIR, "vectorizer.joblib")
# MODEL_PATH = os.path.join(BASE_DIR, "model.joblib")

# _vectorizer = None
# _model = None


# def _load_components():
#     """Load vectorizer and model only once (lazy loading)."""
#     global _vectorizer, _model

#     if _vectorizer is None:
#         _vectorizer = joblib.load(VECTORIZER_PATH)

#     if _model is None:
#         _model = joblib.load(MODEL_PATH)

#     return _vectorizer, _model


# def verify_article(text: str) -> Tuple[str, float]:
#     """
#     Verify an article.

#     Returns:
#         ("Real", 0.88) or ("Fake", 0.41)
#     """
#     if not text or not text.strip():
#         return ("Unknown", 0.0)

#     vectorizer, model = _load_components()

#     X = vectorizer.transform([text])

#     # 0 = Real, 1 = Fake
#     prediction = model.predict(X)[0]
#     probabilities = model.predict_proba(X)[0]

#     confidence = float(probabilities[prediction])

#     label = "Fake" if prediction == 1 else "Real"

#     return label, round(confidence, 2)
