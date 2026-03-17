from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from pathlib import Path
import os

from dotenv import load_dotenv

from backend.agent.agent_services import run_agent
from backend.services.rag_services import chat_with_news

BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
load_dotenv(dotenv_path=ENV_PATH)

print("ENV PATH:", ENV_PATH)
print("NEWSDATA_API_KEY LOADED:", bool(os.getenv("NEWSDATA_API_KEY")))
print("MISTRAL_API_KEY LOADED:", bool(os.getenv("MISTRAL_API_KEY")))

app = FastAPI(title="Media Modulator")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AgentRequest(BaseModel):
    keywords: List[str]

@app.post("/agent")
async def agent_entry(request: AgentRequest):
    try:
        return await run_agent(request.keywords)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ChatRequest(BaseModel):
    query: str

@app.post("/chatbot")
def chat_entry(request: ChatRequest):
    try:
        return chat_with_news(request.query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))