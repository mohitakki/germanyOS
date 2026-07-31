"""
Germany OS - FastAPI Dynamic Backend API
Powered by official Google Gemini SDK (`google-genai`), RAG Vector Knowledge Engine, and SQLite Database.
"""
import os
import sqlite3
import json
from typing import List, Optional, Dict, Any
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types

from rag_engine import rag_instance

# Load environment variables
load_dotenv(Path(__file__).parent.parent / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")
DB_PATH = Path(__file__).parent.parent / "germanyos.db"

client = None
if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    client = genai.Client(api_key=GEMINI_API_KEY)

app = FastAPI(
    title="Germany OS API (Google Gemini Edition)",
    description="Dynamic AI backend powered by Google Gemini SDK for German learning & career preparation",
    version="1.0.0"
)

# Enable CORS for Vite frontend on localhost:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize SQLite Database
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_stats (
            id INTEGER PRIMARY KEY DEFAULT 1,
            streak_days INTEGER DEFAULT 1,
            current_level TEXT DEFAULT 'A1',
            vocab_learned INTEGER DEFAULT 15,
            speaking_minutes INTEGER DEFAULT 10,
            interview_readiness INTEGER DEFAULT 25,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("INSERT OR IGNORE INTO user_stats (id) VALUES (1)")
    conn.commit()
    conn.close()

init_db()

# Pydantic Schemas
class TutorChatRequest(BaseModel):
    message: str
    level: str = "A1"
    scenario: str = "interview"
    history: List[Dict[str, str]] = []

class WritingRequest(BaseModel):
    text: str
    doc_type: str = "cover_letter"

class RAGQueryRequest(BaseModel):
    query: str

# 1. Health Check
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "Germany OS Dynamic Backend API (Google Gemini SDK)",
        "gemini_configured": bool(client),
        "database": "sqlite:///" + str(DB_PATH)
    }

# 2. AI Tutor Endpoint (Google Gemini SDK)
@app.post("/api/tutor/chat")
def tutor_chat(req: TutorChatRequest):
    # RAG Retrieval for context grounding
    rag_docs = rag_instance.query(req.message, top_k=2)
    rag_context = "\n".join([f"[{d['category']}] {d['title']}: {d['content']}" for d in rag_docs])

    system_prompt = f"""You are Germany OS AI Coach - an expert native German teacher and tech career mentor powered by Google Gemini.
Target German Level: {req.level}
Scenario: {req.scenario}

GROUNDED RAG KNOWLEDGE:
{rag_context}

User Message: {req.message}

Respond in German appropriate for level {req.level}.
Always return response strictly as JSON with keys:
{{
  "germanReply": "...",
  "englishTranslation": "...",
  "grammarCorrections": ["..."],
  "vocabularyTips": ["..."]
}}"""

    if client:
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=system_prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                ),
            )
            text_out = response.text
            return json.loads(text_out[text_out.find("{"):text_out.rfind("}")+1])
        except Exception as e:
            print("Gemini API error:", e)

    # Fallback
    return {
        "germanReply": f"Hallo! (Gemini Level {req.level}). Gut gemacht! Wir üben zusammen für das Szenario '{req.scenario}'.",
        "englishTranslation": f"Hello! Well done! We are practicing together for the scenario '{req.scenario}'.",
        "grammarCorrections": [],
        "vocabularyTips": [f"Tip for {req.scenario}: 'die Erfahrung' = experience."]
    }

# 3. Writing Assistant Endpoint (Google Gemini)
@app.post("/api/writing/correct")
def writing_correct(req: WritingRequest):
    if client:
        try:
            prompt = f"""Analyze and improve this German {req.doc_type}:
'{req.text}'

Format response strictly as JSON with keys:
{{
  "correctedText": "...",
  "grammarScore": 92,
  "correctionsList": [{{"original": "...", "corrected": "...", "explanation": "..."}}],
  "formalVersion": "..."
}}"""
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                ),
            )
            text_out = response.text
            return json.loads(text_out[text_out.find("{"):text_out.rfind("}")+1])
        except Exception as e:
            print("Gemini Writing API error:", e)

    return {
        "correctedText": req.text.replace("ich", "ich").title(),
        "grammarScore": 90,
        "correctionsList": [{"original": req.text[:20], "corrected": req.text[:20].title(), "explanation": "In German, all nouns must be capitalized."}],
        "formalVersion": f"Sehr geehrte Damen und Herren,\n\n{req.text}\n\nMit freundlichen Grüßen,\n[Ihr Name]"
    }

# 4. RAG Knowledge Search Endpoint
@app.post("/api/rag/query")
def rag_query(req: RAGQueryRequest):
    results = rag_instance.query(req.query, top_k=4)
    return {"query": req.query, "results": results}

# 5. User Stats DB Persistence
@app.get("/api/stats")
def get_stats():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT streak_days, current_level, vocab_learned, speaking_minutes, interview_readiness FROM user_stats WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "streakDays": row[0],
            "currentLevel": row[1],
            "vocabLearned": row[2],
            "speakingMinutes": row[3],
            "interviewReadiness": row[4]
        }
    return {"streakDays": 1, "currentLevel": "A1", "vocabLearned": 15, "speakingMinutes": 10, "interviewReadiness": 25}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
