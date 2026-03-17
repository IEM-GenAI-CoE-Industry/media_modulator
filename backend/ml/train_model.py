import pandas as pd
import re
import joblib

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report


# ---------------------- Text Cleaning ----------------------
def clean_text(text):
    if pd.isna(text):
        return ""
    text = text.lower()
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"[^a-z0-9']", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


# ---------------------- Load Dataset ----------------------
df = pd.read_csv("../../datasets/Truth_Seeker_Model_Dataset.csv", on_bad_lines="skip")

# Keep valid labels only
df = df.dropna(subset=["BinaryNumTarget"])

# Combine useful text fields
df["content"] = (
    df["statement"].fillna("") + " " + df["tweet"].fillna("")
)

df["clean_text"] = df["content"].apply(clean_text)

X = df["clean_text"]
y = df["BinaryNumTarget"].astype(int)   # 1 = True, 0 = False


# ---------------------- Train/Test Split ----------------------
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# ---------------------- Vectorizer ----------------------
vectorizer = TfidfVectorizer(
    max_features=5000,
    ngram_range=(1, 2),
    stop_words="english"
)

X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec = vectorizer.transform(X_test)


# ---------------------- Model ----------------------
model = LogisticRegression(
    max_iter=300,
    solver="liblinear"
)

model.fit(X_train_vec, y_train)


# ---------------------- Evaluation ----------------------
y_pred = model.predict(X_test_vec)

print("Accuracy:", accuracy_score(y_test, y_pred))
print("\nClassification Report:\n")
print(classification_report(y_test, y_pred, target_names=["Fake", "Real"]))


# ---------------------- Save Model ----------------------
joblib.dump(vectorizer, "vectorizer.joblib")
joblib.dump(model, "model.joblib")

print("\nSaved:")
print("- vectorizer.joblib")
print("- model.joblib")



# import pandas as pd
# import re
# import joblib

# from sklearn.model_selection import train_test_split
# from sklearn.feature_extraction.text import TfidfVectorizer
# from sklearn.linear_model import LogisticRegression
# from sklearn.metrics import accuracy_score, classification_report


# # ----------------------------
# # Text Cleaning Function
# # ----------------------------
# def clean_text(text):
#     if pd.isna(text):
#         return ""
#     text = text.lower()
#     text = re.sub(r"http\S+|www\.\S+", " ", text)
#     text = re.sub(r"[^a-z0-9']", " ", text)
#     text = re.sub(r"\s+", " ", text).strip()
#     return text


# # ----------------------------
# # Load Dataset
# # ----------------------------
# # Expecting:
# # Fake.csv → fake news
# # True.csv → real news
# fake = pd.read_csv("../../datasets/Fake.csv")
# real = pd.read_csv("../../datasets/True.csv")

# # Label convention:
# # 1 = Fake
# # 0 = Real
# fake["label"] = 1
# real["label"] = 0

# df = pd.concat([fake, real], axis=0).reset_index(drop=True)

# # Combine title + text
# if "title" in df.columns:
#     df["content"] = (df["title"] + " " + df["text"]).fillna("")
# else:
#     df["content"] = df["text"].fillna("")

# df["clean_text"] = df["content"].apply(clean_text)


# # ----------------------------
# # Train / Test Split
# # ----------------------------
# X = df["clean_text"]
# y = df["label"]

# X_train, X_test, y_train, y_test = train_test_split(
#     X,
#     y,
#     test_size=0.2,
#     random_state=42,
#     stratify=y
# )


# # ----------------------------
# # Vectorization
# # ----------------------------
# vectorizer = TfidfVectorizer(
#     max_features=5000,
#     stop_words="english"
# )

# X_train_vec = vectorizer.fit_transform(X_train)
# X_test_vec = vectorizer.transform(X_test)


# # ----------------------------
# # Model Training
# # ----------------------------
# model = LogisticRegression(
#     max_iter=200,
#     solver="liblinear"
# )

# model.fit(X_train_vec, y_train)


# # ----------------------------
# # Evaluation
# # ----------------------------
# y_pred = model.predict(X_test_vec)

# print("Accuracy:", accuracy_score(y_test, y_pred))
# print("\nClassification Report:\n")
# print(classification_report(y_test, y_pred))


# # ----------------------------
# # Save Model & Vectorizer
# # ----------------------------
# joblib.dump(vectorizer, "vectorizer.joblib")
# joblib.dump(model, "model.joblib")

# print("\nSaved files:")
# print("- vectorizer.joblib")
# print("- model.joblib")
