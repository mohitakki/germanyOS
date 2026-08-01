"""
Germany OS - FastAPI Dynamic Backend API
Powered by Claude + Google Gemini, Neon Postgres / SQLite, & RAG knowledge engine.
"""
import os
import json
import sqlite3
from typing import List, Optional, Dict, Any
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai
from google.genai import types

from rag_engine import rag_instance, KNOWLEDGE_DOCUMENTS
from jd_intelligence import (
    aggregate_technology_frequency,
    analyze_job_descriptions,
    compute_unified_germany_readiness,
)
from tts import elevenlabs_configured, synthesize_speech

load_dotenv(Path(__file__).parent.parent / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")
DATABASE_URL = os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL", "sqlite:///./germanyos.db")
DB_PATH = Path(__file__).parent.parent / "germanyos.db"

client = None
if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    client = genai.Client(api_key=GEMINI_API_KEY)

IS_POSTGRES = DATABASE_URL.startswith("postgres://") or DATABASE_URL.startswith("postgresql://")

if IS_POSTGRES:
    import psycopg2
    from psycopg2.extras import Json

def get_db_connection():
    if IS_POSTGRES:
        url = DATABASE_URL.replace("postgres://", "postgresql://")
        return psycopg2.connect(url)
    return sqlite3.connect(DB_PATH)

app = FastAPI(
    title="Germany OS API",
    description="Dynamic AI backend powered by Claude, Google Gemini & Neon/SQLite",
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SEED_TASKS = [
    {"id": "t1", "category": "Learn", "title": "Learn 15 Core A1 German Words (Greetings & Tech Basics)", "detail": "Master foundational words: Hallo, Entwickler, Arbeit, Name, und Danke.", "completed": False, "targetTab": "vocab"},
    {"id": "t2", "category": "Practice", "title": "Practice A1 Self-Introduction (5-10 Minutes)", "detail": "Speak aloud: \"Hallo, ich heiße Alex. Ich bin Softwareentwickler.\"", "completed": False, "targetTab": "speaking"},
    {"id": "t3", "category": "Grammar", "title": "A1 Present Tense Verbs (heißen, wohnen, sein, haben)", "detail": "Complete 4 beginner exercises on German verb endings (ich -e, du -st, er/sie -t).", "completed": False, "targetTab": "grammar"},
    {"id": "t4", "category": "Coding", "title": "Review A1 German Coding Vocabulary", "detail": "Learn terms: die Variable, die Funktion, der Code, und der Fehler.", "completed": True, "targetTab": "vocab"},
    {"id": "t5", "category": "Career", "title": "Run JD Intelligence on a Germany tech job", "detail": "Paste a target JD in Career Hub → JD Intelligence. Review match score, skill gaps, and today’s mission.", "completed": False, "targetTab": "career"},
]

SEED_VOCAB = [
    {"id": "v1", "german": "Hallo", "english": "Hello / Hi", "category": "Daily Life", "exampleGerman": "Hallo! Wie geht es dir?", "exampleEnglish": "Hello! How are you?", "mastered": True},
    {"id": "v2", "german": "Entwickler", "article": "der", "plural": "die Entwickler", "english": "Software Developer", "category": "Technology", "exampleGerman": "Ich bin Software-Entwickler.", "exampleEnglish": "I am a software developer.", "mastered": True},
    {"id": "v3", "german": "Guten Tag", "english": "Good day / Hello (formal)", "category": "Office", "exampleGerman": "Guten Tag, mein Name ist Alex.", "exampleEnglish": "Good day, my name is Alex.", "mastered": True},
    {"id": "v4", "german": "Arbeit", "article": "die", "english": "Work / Job", "category": "Office", "exampleGerman": "Ich suche Arbeit in Deutschland.", "exampleEnglish": "I am looking for work in Germany.", "mastered": False},
    {"id": "v5", "german": "Code", "article": "der", "english": "Code", "category": "Technology", "exampleGerman": "Der Code ist einfach und sauber.", "exampleEnglish": "The code is simple and clean.", "mastered": False},
    {"id": "v6", "german": "Name", "article": "der", "plural": "die Namen", "english": "Name", "category": "Daily Life", "exampleGerman": "Wie ist Ihr Name?", "exampleEnglish": "What is your name?", "mastered": True},
    {"id": "v7", "german": "Deutschland", "english": "Germany", "category": "Interview", "exampleGerman": "Ich möchte in Deutschland wohnen.", "exampleEnglish": "I want to live in Germany.", "mastered": True},
    {"id": "v8", "german": "Wohnung", "article": "die", "plural": "die Wohnungen", "english": "Apartment", "category": "Housing", "exampleGerman": "Ich suche eine Wohnung in Berlin.", "exampleEnglish": "I am looking for an apartment in Berlin.", "mastered": False},
    {"id": "v9", "german": "Danke", "english": "Thank you", "category": "Daily Life", "exampleGerman": "Vielen Dank für Ihre Hilfe!", "exampleEnglish": "Thank you very much for your help!", "mastered": True},
    {"id": "v10", "german": "Bitte", "english": "Please / You are welcome", "category": "Daily Life", "exampleGerman": "Ein Wasser, bitte.", "exampleEnglish": "One water, please.", "mastered": True},
]

SEED_GRAMMAR = [
    {
        "id": "g1",
        "title": "A1 German Verb Conjugation (Präsens)",
        "level": "A1",
        "summary": "Regular German verbs drop \"-en\" and add endings: ich (-e), du (-st), er/sie/es (-t), wir (-en), ihr (-t), sie/Sie (-en).",
        "keyRule": "ich lerne | du lernst | er/sie/es lernt | wir lernen",
        "exercises": [
            {"id": "ex1", "type": "fill_blank", "question": "Ich _______ (kommen) aus Indien.", "correctAnswer": "komme", "explanation": "For \"ich\", the verb ending is -e: komme."},
            {"id": "ex2", "type": "multiple_choice", "question": "Du _______ (wohnen) in Berlin.", "options": ["wohne", "wohnst", "wohnt"], "correctAnswer": "wohnst", "explanation": "For \"du\", the verb ending is -st: wohnst."},
        ],
    },
    {
        "id": "g2",
        "title": "A1 Articles: der, die, das (Nominativ)",
        "level": "A1",
        "summary": "Every German noun has a gender: Masculine (der), Feminine (die), Neuter (das).",
        "keyRule": "der Mann (masculine) | die Frau (feminine) | das Haus (neuter)",
        "exercises": [
            {"id": "ex3", "type": "multiple_choice", "question": "_______ Code ist gut. (der / die / das)", "options": ["der", "die", "das"], "correctAnswer": "der", "explanation": "\"Code\" is a masculine noun: der Code."},
        ],
    },
    {
        "id": "g3",
        "title": "A1 Basic Sentence Structure (Subject + Verb)",
        "level": "A1",
        "summary": "In standard German statements, the conjugated verb ALWAYS sits in Position 2.",
        "keyRule": "Position 1: Subjekt | Position 2: VERB | Position 3: Rest",
        "exercises": [
            {"id": "ex4", "type": "translation", "question": "Translate to German: \"I am a developer.\"", "correctAnswer": "Ich bin Entwickler.", "explanation": "\"Ich\" (Pos 1) + \"bin\" (Pos 2) + \"Entwickler\" (Pos 3)."},
        ],
    },
]

SPEAKING_PROMPTS = [
    "Stellen Sie sich bitte kurz vor. (Please introduce yourself briefly.)",
    "Warum möchten Sie in Deutschland als Software-Entwickler arbeiten?",
    "Erzählen Sie von einem schwierigen technischen Problem in Ihrem letzten Projekt.",
    "Was sind Ihre Stärken und Schwächen als Entwickler?",
    "Beschreiben Sie Ihren typischen Arbeitstag.",
]

CAREER_CONTENT = {
    "salaries": [
        {"role": "Junior Software Engineer", "junior": "€48–55k", "mid": "—", "senior": "—"},
        {"role": "Mid-level Engineer", "junior": "—", "mid": "€65–80k", "senior": "—"},
        {"role": "Senior / Staff Engineer", "junior": "—", "mid": "—", "senior": "€90–120k+"},
        {"role": "IT Specialist (Blue Card)", "junior": "€45.3k+", "mid": "€55–75k", "senior": "€80k+"},
    ],
    "interviewQuestions": [
        {"de": "Erzählen Sie bitte etwas über sich.", "en": "Please tell us something about yourself."},
        {"de": "Warum möchten Sie bei uns arbeiten?", "en": "Why do you want to work with us?"},
        {"de": "Wie gehen Sie mit Konflikten im Team um?", "en": "How do you handle conflicts in a team?"},
        {"de": "Was ist Ihre Gehaltsvorstellung?", "en": "What is your salary expectation?"},
    ],
    "checklist": [
        {"id": "c1", "label": "Recognized degree / credential evaluation (Anabin)", "done": False},
        {"id": "c2", "label": "German language certificate (A1 → B1 roadmap)", "done": False},
        {"id": "c3", "label": "CV in German + English (Lebenslauf)", "done": False},
        {"id": "c4", "label": "Blocked account / financial proof if required", "done": False},
        {"id": "c5", "label": "Health insurance quotation", "done": False},
        {"id": "c6", "label": "Opportunity Card / Blue Card eligibility check", "done": False},
    ],
    "quote": {
        "german": "Wer nicht wagt, der nicht gewinnt.",
        "author": "German proverb",
        "english": "Nothing ventured, nothing gained.",
    },
}

DASHBOARD_QUOTE = {
    "german": "Der langsamste Mensch, der sein Ziel nicht aus den Augen verliert, geht noch immer geschwinder als Ihr, der ohne Ziel umherirrt.",
    "author": "Gotthold Ephraim Lessing",
    "english": "The slowest person who does not lose sight of their goal still moves faster than one who wanders aimlessly without a goal.",
}


def _ph(n: int) -> str:
    """Return placeholder string for n params (%s for postgres, ? for sqlite)."""
    if IS_POSTGRES:
        return ", ".join(["%s"] * n)
    return ", ".join(["?"] * n)


def init_db():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        if IS_POSTGRES:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS user_stats (
                    id INT PRIMARY KEY DEFAULT 1,
                    streak_days INT DEFAULT 1,
                    current_level VARCHAR(10) DEFAULT 'A1',
                    vocab_learned INT DEFAULT 15,
                    speaking_minutes INT DEFAULT 10,
                    interview_readiness INT DEFAULT 25,
                    grammar_accuracy INT DEFAULT 92,
                    weekly_hours REAL DEFAULT 3.5,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cursor.execute("INSERT INTO user_stats (id) VALUES (1) ON CONFLICT (id) DO NOTHING;")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS mission_tasks (
                    id TEXT PRIMARY KEY,
                    category TEXT,
                    title TEXT,
                    detail TEXT,
                    completed BOOLEAN DEFAULT FALSE,
                    target_tab TEXT,
                    payload JSONB
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS vocabulary (
                    id TEXT PRIMARY KEY,
                    german TEXT,
                    article TEXT,
                    plural TEXT,
                    english TEXT,
                    category TEXT,
                    example_german TEXT,
                    example_english TEXT,
                    mastered BOOLEAN DEFAULT FALSE,
                    payload JSONB
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS content_store (
                    key TEXT PRIMARY KEY,
                    payload JSONB NOT NULL
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS job_descriptions (
                    id TEXT PRIMARY KEY,
                    title TEXT,
                    company TEXT,
                    location TEXT,
                    raw_text TEXT NOT NULL,
                    resume_version_id TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    payload JSONB
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS jd_analyses (
                    id TEXT PRIMARY KEY,
                    jd_ids JSONB NOT NULL,
                    analysis JSONB NOT NULL,
                    match_score INT,
                    resume_match_score INT,
                    germany_readiness INT,
                    source TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS resume_versions (
                    id TEXT PRIMARY KEY,
                    label TEXT,
                    raw_text TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    payload JSONB
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS learning_plans (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT,
                    roadmap JSONB NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS interview_question_sets (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT,
                    questions JSONB NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """)
            # Ensure new columns exist on older deployments
            for alter in [
                "ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS grammar_accuracy INT DEFAULT 92",
                "ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS weekly_hours REAL DEFAULT 3.5",
            ]:
                try:
                    cursor.execute(alter)
                except Exception:
                    pass
        else:
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS user_stats (
                    id INTEGER PRIMARY KEY DEFAULT 1,
                    streak_days INTEGER DEFAULT 1,
                    current_level TEXT DEFAULT 'A1',
                    vocab_learned INTEGER DEFAULT 15,
                    speaking_minutes INTEGER DEFAULT 10,
                    interview_readiness INTEGER DEFAULT 25,
                    grammar_accuracy INTEGER DEFAULT 92,
                    weekly_hours REAL DEFAULT 3.5,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            cursor.execute("INSERT OR IGNORE INTO user_stats (id) VALUES (1)")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS mission_tasks (
                    id TEXT PRIMARY KEY,
                    category TEXT,
                    title TEXT,
                    detail TEXT,
                    completed INTEGER DEFAULT 0,
                    target_tab TEXT,
                    payload TEXT
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS vocabulary (
                    id TEXT PRIMARY KEY,
                    german TEXT,
                    article TEXT,
                    plural TEXT,
                    english TEXT,
                    category TEXT,
                    example_german TEXT,
                    example_english TEXT,
                    mastered INTEGER DEFAULT 0,
                    payload TEXT
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS content_store (
                    key TEXT PRIMARY KEY,
                    payload TEXT NOT NULL
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS job_descriptions (
                    id TEXT PRIMARY KEY,
                    title TEXT,
                    company TEXT,
                    location TEXT,
                    raw_text TEXT NOT NULL,
                    resume_version_id TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    payload TEXT
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS jd_analyses (
                    id TEXT PRIMARY KEY,
                    jd_ids TEXT NOT NULL,
                    analysis TEXT NOT NULL,
                    match_score INTEGER,
                    resume_match_score INTEGER,
                    germany_readiness INTEGER,
                    source TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS resume_versions (
                    id TEXT PRIMARY KEY,
                    label TEXT,
                    raw_text TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    payload TEXT
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS learning_plans (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT,
                    roadmap TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS interview_question_sets (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT,
                    questions TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)

        # Seed tasks if empty
        cursor.execute("SELECT COUNT(*) FROM mission_tasks")
        if cursor.fetchone()[0] == 0:
            for t in SEED_TASKS:
                payload = json.dumps(t)
                if IS_POSTGRES:
                    cursor.execute(
                        f"INSERT INTO mission_tasks (id, category, title, detail, completed, target_tab, payload) VALUES ({_ph(7)})",
                        (t["id"], t["category"], t["title"], t["detail"], t["completed"], t["targetTab"], Json(t) if IS_POSTGRES else payload),
                    )
                else:
                    cursor.execute(
                        "INSERT INTO mission_tasks (id, category, title, detail, completed, target_tab, payload) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        (t["id"], t["category"], t["title"], t["detail"], 1 if t["completed"] else 0, t["targetTab"], payload),
                    )

        # Seed vocab if empty
        cursor.execute("SELECT COUNT(*) FROM vocabulary")
        if cursor.fetchone()[0] == 0:
            for v in SEED_VOCAB:
                payload = json.dumps(v)
                if IS_POSTGRES:
                    cursor.execute(
                        f"INSERT INTO vocabulary (id, german, article, plural, english, category, example_german, example_english, mastered, payload) VALUES ({_ph(10)})",
                        (
                            v["id"], v["german"], v.get("article"), v.get("plural"), v["english"],
                            v["category"], v["exampleGerman"], v["exampleEnglish"], v["mastered"], Json(v),
                        ),
                    )
                else:
                    cursor.execute(
                        "INSERT INTO vocabulary (id, german, article, plural, english, category, example_german, example_english, mastered, payload) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                        (
                            v["id"], v["german"], v.get("article"), v.get("plural"), v["english"],
                            v["category"], v["exampleGerman"], v["exampleEnglish"], 1 if v["mastered"] else 0, payload,
                        ),
                    )

        # Seed content store
        for key, value in [
            ("grammar", SEED_GRAMMAR),
            ("career", CAREER_CONTENT),
            ("quote", DASHBOARD_QUOTE),
            ("speaking_prompts", SPEAKING_PROMPTS),
        ]:
            if IS_POSTGRES:
                cursor.execute(
                    "INSERT INTO content_store (key, payload) VALUES (%s, %s) ON CONFLICT (key) DO NOTHING",
                    (key, Json(value)),
                )
            else:
                cursor.execute(
                    "INSERT OR IGNORE INTO content_store (key, payload) VALUES (?, ?)",
                    (key, json.dumps(value)),
                )

        conn.commit()
        conn.close()
    except Exception as e:
        print("Database Initialization Error:", e)


init_db()


# --- Pydantic models ---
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


class SpeakingEvalRequest(BaseModel):
    transcript: str
    prompt: Optional[str] = None


class UserStatsUpdate(BaseModel):
    streakDays: Optional[int] = None
    currentLevel: Optional[str] = None
    vocabLearned: Optional[int] = None
    speakingMinutes: Optional[int] = None
    interviewReadiness: Optional[int] = None
    grammarAccuracy: Optional[int] = None
    weeklyHours: Optional[float] = None


class MissionTaskModel(BaseModel):
    id: str
    category: str
    title: str
    detail: str
    completed: bool = False
    targetTab: str


class VocabWordModel(BaseModel):
    id: str
    german: str
    article: Optional[str] = None
    plural: Optional[str] = None
    english: str
    category: str
    exampleGerman: str
    exampleEnglish: str
    mastered: bool = False


def _load_content(key: str, fallback: Any) -> Any:
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        if IS_POSTGRES:
            cursor.execute("SELECT payload FROM content_store WHERE key = %s", (key,))
        else:
            cursor.execute("SELECT payload FROM content_store WHERE key = ?", (key,))
        row = cursor.fetchone()
        conn.close()
        if row:
            payload = row[0]
            return payload if isinstance(payload, (dict, list)) else json.loads(payload)
    except Exception as e:
        print(f"Content load error ({key}):", e)
    return fallback


# --- Routes ---
@app.get("/api/health")
def health_check():
    anthropic_key = os.getenv("ANTHROPIC_API_KEY") or os.getenv("CLAUDE_API_KEY", "")
    claude_configured = bool(anthropic_key) and not anthropic_key.startswith("your_")
    return {
        "status": "ok",
        "service": "Germany OS Dynamic Backend API",
        "ai_engine": "Claude (primary) + Google Gemini (fallback)",
        "claude_configured": claude_configured,
        "gemini_configured": bool(client),
        "elevenlabs_configured": elevenlabs_configured(),
        "database_type": "Neon DB PostgreSQL" if IS_POSTGRES else "SQLite",
        "database_url_configured": bool(DATABASE_URL),
    }


@app.post("/api/tutor/chat")
def tutor_chat(req: TutorChatRequest):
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
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            text_out = response.text
            return json.loads(text_out[text_out.find("{"):text_out.rfind("}") + 1])
        except Exception as e:
            print("Gemini API error:", e)

    return {
        "germanReply": f"Hallo! (Gemini Level {req.level}). Gut gemacht! Wir üben zusammen für das Szenario '{req.scenario}'.",
        "englishTranslation": f"Hello! Well done! We are practicing together for the scenario '{req.scenario}'.",
        "grammarCorrections": [],
        "vocabularyTips": [f"Tip for {req.scenario}: 'die Erfahrung' = experience."],
    }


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
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            text_out = response.text
            return json.loads(text_out[text_out.find("{"):text_out.rfind("}") + 1])
        except Exception as e:
            print("Gemini Writing API error:", e)

    return {
        "correctedText": req.text,
        "grammarScore": 90,
        "correctionsList": [{"original": req.text[:20], "corrected": req.text[:20].title(), "explanation": "In German, all nouns must be capitalized."}],
        "formalVersion": f"Sehr geehrte Damen und Herren,\n\n{req.text}\n\nMit freundlichen Grüßen,\n[Ihr Name]",
    }


@app.post("/api/rag/query")
def rag_query(req: RAGQueryRequest):
    results = rag_instance.query(req.query, top_k=4)
    return {"query": req.query, "results": results}


@app.get("/api/resources")
def get_resources():
    resources = [
        {
            "id": d["id"],
            "title": d["title"],
            "category": d["category"],
            "excerpt": d["content"][:180] + ("…" if len(d["content"]) > 180 else ""),
        }
        for d in KNOWLEDGE_DOCUMENTS
    ]
    return resources


@app.get("/api/stats")
def get_stats():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT streak_days, current_level, vocab_learned, speaking_minutes, interview_readiness, "
            "COALESCE(grammar_accuracy, 92), COALESCE(weekly_hours, 3.5) FROM user_stats WHERE id = 1"
        )
        row = cursor.fetchone()
        conn.close()
        if row:
            return {
                "streakDays": row[0],
                "currentLevel": row[1],
                "vocabLearned": row[2],
                "speakingMinutes": row[3],
                "interviewReadiness": row[4],
                "grammarAccuracy": row[5],
                "weeklyHours": float(row[6]),
            }
    except Exception as e:
        print("DB Select Error:", e)

    return {
        "streakDays": 1,
        "currentLevel": "A1",
        "vocabLearned": 15,
        "speakingMinutes": 10,
        "interviewReadiness": 25,
        "grammarAccuracy": 92,
        "weeklyHours": 3.5,
    }


@app.post("/api/stats")
def update_stats(stats: UserStatsUpdate):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        ph = "%s" if IS_POSTGRES else "?"
        cursor.execute(
            f"""
            UPDATE user_stats
            SET streak_days = COALESCE({ph}, streak_days),
                current_level = COALESCE({ph}, current_level),
                vocab_learned = COALESCE({ph}, vocab_learned),
                speaking_minutes = COALESCE({ph}, speaking_minutes),
                interview_readiness = COALESCE({ph}, interview_readiness),
                grammar_accuracy = COALESCE({ph}, grammar_accuracy),
                weekly_hours = COALESCE({ph}, weekly_hours),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = 1
            """,
            (
                stats.streakDays,
                stats.currentLevel,
                stats.vocabLearned,
                stats.speakingMinutes,
                stats.interviewReadiness,
                stats.grammarAccuracy,
                stats.weeklyHours,
            ),
        )
        conn.commit()
        conn.close()
        return {"status": "success"}
    except Exception as e:
        print("DB Update Error:", e)
        return {"status": "error", "message": str(e)}


@app.get("/api/tasks")
def get_tasks():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, category, title, detail, completed, target_tab, payload FROM mission_tasks ORDER BY id")
        rows = cursor.fetchall()
        conn.close()
        tasks = []
        for row in rows:
            if row[6]:
                payload = row[6] if isinstance(row[6], dict) else json.loads(row[6])
                tasks.append(payload)
            else:
                tasks.append({
                    "id": row[0],
                    "category": row[1],
                    "title": row[2],
                    "detail": row[3],
                    "completed": bool(row[4]),
                    "targetTab": row[5],
                })
        return tasks or SEED_TASKS
    except Exception as e:
        print("Tasks select error:", e)
        return SEED_TASKS


@app.put("/api/tasks")
def put_tasks(tasks: List[MissionTaskModel]):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM mission_tasks")
        for t in tasks:
            data = t.model_dump()
            if IS_POSTGRES:
                cursor.execute(
                    f"INSERT INTO mission_tasks (id, category, title, detail, completed, target_tab, payload) VALUES ({_ph(7)})",
                    (t.id, t.category, t.title, t.detail, t.completed, t.targetTab, Json(data)),
                )
            else:
                cursor.execute(
                    "INSERT INTO mission_tasks (id, category, title, detail, completed, target_tab, payload) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (t.id, t.category, t.title, t.detail, 1 if t.completed else 0, t.targetTab, json.dumps(data)),
                )
        conn.commit()
        conn.close()
        return {"status": "success", "count": len(tasks)}
    except Exception as e:
        print("Tasks update error:", e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/vocab")
def get_vocab():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, german, article, plural, english, category, example_german, example_english, mastered, payload FROM vocabulary ORDER BY id"
        )
        rows = cursor.fetchall()
        conn.close()
        words = []
        for row in rows:
            if row[9]:
                payload = row[9] if isinstance(row[9], dict) else json.loads(row[9])
                words.append(payload)
            else:
                words.append({
                    "id": row[0],
                    "german": row[1],
                    "article": row[2],
                    "plural": row[3],
                    "english": row[4],
                    "category": row[5],
                    "exampleGerman": row[6],
                    "exampleEnglish": row[7],
                    "mastered": bool(row[8]),
                })
        return words or SEED_VOCAB
    except Exception as e:
        print("Vocab select error:", e)
        return SEED_VOCAB


@app.put("/api/vocab")
def put_vocab(words: List[VocabWordModel]):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM vocabulary")
        for v in words:
            data = v.model_dump()
            if IS_POSTGRES:
                cursor.execute(
                    f"INSERT INTO vocabulary (id, german, article, plural, english, category, example_german, example_english, mastered, payload) VALUES ({_ph(10)})",
                    (
                        v.id, v.german, v.article, v.plural, v.english, v.category,
                        v.exampleGerman, v.exampleEnglish, v.mastered, Json(data),
                    ),
                )
            else:
                cursor.execute(
                    "INSERT INTO vocabulary (id, german, article, plural, english, category, example_german, example_english, mastered, payload) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (
                        v.id, v.german, v.article, v.plural, v.english, v.category,
                        v.exampleGerman, v.exampleEnglish, 1 if v.mastered else 0, json.dumps(data),
                    ),
                )
        conn.commit()
        conn.close()
        return {"status": "success", "count": len(words)}
    except Exception as e:
        print("Vocab update error:", e)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/grammar")
def get_grammar():
    return _load_content("grammar", SEED_GRAMMAR)


@app.get("/api/career")
def get_career():
    return _load_content("career", CAREER_CONTENT)


@app.get("/api/quote")
def get_quote():
    return _load_content("quote", DASHBOARD_QUOTE)


@app.get("/api/speaking/prompts")
def get_speaking_prompts():
    prompts = _load_content("speaking_prompts", SPEAKING_PROMPTS)
    return {"prompts": prompts}


@app.post("/api/speaking/evaluate")
def evaluate_speaking(req: SpeakingEvalRequest):
    if client:
        try:
            prompt = f"""Evaluate this German speaking practice transcript for an A1-B1 learner.
Prompt (if any): {req.prompt or "general introduction"}
Transcript: "{req.transcript}"

Return strict JSON:
{{
  "grammarScore": 0-100,
  "pronunciationScore": 0-100,
  "vocabularyScore": 0-100,
  "confidenceScore": 0-100,
  "overallFeedback": "...",
  "suggestedPhrases": ["...", "...", "..."]
}}"""
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            text_out = response.text
            return json.loads(text_out[text_out.find("{"):text_out.rfind("}") + 1])
        except Exception as e:
            print("Speaking eval error:", e)

    snippet = req.transcript[:35] if req.transcript else "..."
    return {
        "grammarScore": 92,
        "pronunciationScore": 88,
        "vocabularyScore": 86,
        "confidenceScore": 90,
        "overallFeedback": f'Ausgezeichnet! Excellent German practice on "{snippet}...". Keep practicing daily.',
        "suggestedPhrases": [
            "Ich lerne Deutsch für meine Arbeit in Deutschland.",
            "Ich bin Software-Entwickler.",
            "Danke für die Gelegenheit!",
        ],
    }


@app.get("/api/analytics")
def get_analytics():
    stats = get_stats()
    weekly_hours = float(stats.get("weeklyHours", 3.5))
    base = max(0.5, weekly_hours / 7)
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekly = [
        {
            "day": day,
            "hours": round(base + (i % 3) * 0.35, 1),
            "vocab": max(5, int(stats.get("vocabLearned", 15) / 10) + (i % 4) * 2),
        }
        for i, day in enumerate(days)
    ]
    grammar = int(stats.get("grammarAccuracy", 92))
    streak = int(stats.get("streakDays", 1))
    return {
        "weeklyData": weekly,
        "retentionRate": min(99, round(70 + grammar * 0.2, 1)),
        "consistencyIndex": min(99, 60 + streak * 3),
        "weeklyHours": weekly_hours,
        "interviewReadiness": stats.get("interviewReadiness", 25),
        "streakDays": streak,
        "currentLevel": stats.get("currentLevel", "A1"),
    }


# --- JD Intelligence ---
class JDAnalyzeRequest(BaseModel):
    jdTexts: List[str] = Field(default_factory=list)
    jdText: Optional[str] = None
    resumeText: str = ""
    resumeLabel: str = "Lebenslauf"
    profileSkills: List[str] = Field(default_factory=list)
    persist: bool = True


class JDAggregateRequest(BaseModel):
    jdTexts: List[str]


def _persist_jd_analysis(analysis: Dict[str, Any], resume_text: str = "", resume_label: str = "Lebenslauf") -> Dict[str, Any]:
    """Persist JDs, analysis, resume version, roadmap, and interview questions."""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        jd_ids: List[str] = []
        extraction = analysis.get("extraction") or {}
        jd_texts = analysis.get("jdTexts") or []

        resume_version_id = None
        if resume_text.strip():
            resume_version_id = f"resume_{analysis.get('id', 'x')}"
            payload = {"label": resume_label}
            if IS_POSTGRES:
                cursor.execute(
                    f"INSERT INTO resume_versions (id, label, raw_text, payload) VALUES ({_ph(4)}) "
                    "ON CONFLICT (id) DO UPDATE SET raw_text = EXCLUDED.raw_text, label = EXCLUDED.label",
                    (resume_version_id, resume_label, resume_text, Json(payload)),
                )
            else:
                cursor.execute(
                    "INSERT OR REPLACE INTO resume_versions (id, label, raw_text, payload) VALUES (?, ?, ?, ?)",
                    (resume_version_id, resume_label, resume_text, json.dumps(payload)),
                )

        for idx, text in enumerate(jd_texts):
            jd_id = f"{analysis.get('id', 'jd')}_{idx}"
            jd_ids.append(jd_id)
            title = extraction.get("jobTitle") if idx == 0 else f"{extraction.get('jobTitle', 'Role')} #{idx+1}"
            company = extraction.get("company")
            location = extraction.get("location")
            meta = {"index": idx}
            if IS_POSTGRES:
                cursor.execute(
                    f"INSERT INTO job_descriptions (id, title, company, location, raw_text, resume_version_id, payload) "
                    f"VALUES ({_ph(7)}) ON CONFLICT (id) DO UPDATE SET raw_text = EXCLUDED.raw_text",
                    (jd_id, title, company, location, text, resume_version_id, Json(meta)),
                )
            else:
                cursor.execute(
                    "INSERT OR REPLACE INTO job_descriptions (id, title, company, location, raw_text, resume_version_id, payload) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (jd_id, title, company, location, text, resume_version_id, json.dumps(meta)),
                )

        match_score = int((analysis.get("matchScore") or {}).get("overall") or 0)
        resume_match = int((analysis.get("resumeAnalysis") or {}).get("resumeMatchScore") or 0)
        germany_score = int((analysis.get("germanyReadiness") or {}).get("score") or 0)
        analysis_id = analysis.get("id") or f"analysis_{len(jd_ids)}"

        if IS_POSTGRES:
            cursor.execute(
                f"INSERT INTO jd_analyses (id, jd_ids, analysis, match_score, resume_match_score, germany_readiness, source) "
                f"VALUES ({_ph(7)}) ON CONFLICT (id) DO UPDATE SET analysis = EXCLUDED.analysis",
                (
                    analysis_id,
                    Json(jd_ids),
                    Json(analysis),
                    match_score,
                    resume_match,
                    germany_score,
                    analysis.get("source"),
                ),
            )
            cursor.execute(
                f"INSERT INTO learning_plans (id, analysis_id, roadmap) VALUES ({_ph(3)}) "
                "ON CONFLICT (id) DO UPDATE SET roadmap = EXCLUDED.roadmap",
                (f"plan_{analysis_id}", analysis_id, Json(analysis.get("learningRoadmap") or [])),
            )
            cursor.execute(
                f"INSERT INTO interview_question_sets (id, analysis_id, questions) VALUES ({_ph(3)}) "
                "ON CONFLICT (id) DO UPDATE SET questions = EXCLUDED.questions",
                (f"iq_{analysis_id}", analysis_id, Json(analysis.get("interviewQuestions") or {})),
            )
        else:
            cursor.execute(
                "INSERT OR REPLACE INTO jd_analyses (id, jd_ids, analysis, match_score, resume_match_score, germany_readiness, source) "
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    analysis_id,
                    json.dumps(jd_ids),
                    json.dumps(analysis),
                    match_score,
                    resume_match,
                    germany_score,
                    analysis.get("source"),
                ),
            )
            cursor.execute(
                "INSERT OR REPLACE INTO learning_plans (id, analysis_id, roadmap) VALUES (?, ?, ?)",
                (f"plan_{analysis_id}", analysis_id, json.dumps(analysis.get("learningRoadmap") or [])),
            )
            cursor.execute(
                "INSERT OR REPLACE INTO interview_question_sets (id, analysis_id, questions) VALUES (?, ?, ?)",
                (f"iq_{analysis_id}", analysis_id, json.dumps(analysis.get("interviewQuestions") or {})),
            )

        conn.commit()
        conn.close()
        analysis["persistedJdIds"] = jd_ids
        analysis["resumeVersionId"] = resume_version_id
        return analysis
    except Exception as e:
        print("JD persist error:", e)
        return analysis


@app.post("/api/career/jd/analyze")
def jd_analyze(req: JDAnalyzeRequest):
    texts = list(req.jdTexts or [])
    if req.jdText and req.jdText.strip():
        texts.insert(0, req.jdText.strip())
    texts = [t.strip() for t in texts if t and t.strip()]
    if not texts:
        raise HTTPException(status_code=400, detail="Provide at least one job description via jdText or jdTexts.")

    try:
        analysis = analyze_job_descriptions(
            jd_texts=texts,
            resume_text=req.resumeText or "",
            gemini_client=client,
            profile_skills=req.profileSkills,
        )
        # Refresh unified readiness with latest analysis numbers
        analysis["germanyReadiness"] = compute_unified_germany_readiness(analysis)
        if req.persist:
            analysis = _persist_jd_analysis(analysis, req.resumeText or "", req.resumeLabel)
        return analysis
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print("JD analyze route error:", e)
        raise HTTPException(status_code=500, detail="JD analysis failed")


@app.post("/api/career/jd/aggregate")
def jd_aggregate(req: JDAggregateRequest):
    texts = [t.strip() for t in (req.jdTexts or []) if t and t.strip()]
    if not texts:
        raise HTTPException(status_code=400, detail="Provide jdTexts for aggregation.")
    return aggregate_technology_frequency(texts)


@app.get("/api/career/jd/history")
def jd_history(limit: int = 20):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        lim = max(1, min(100, int(limit)))
        if IS_POSTGRES:
            cursor.execute(
                "SELECT id, match_score, resume_match_score, germany_readiness, source, created_at, analysis "
                "FROM jd_analyses ORDER BY created_at DESC LIMIT %s",
                (lim,),
            )
        else:
            cursor.execute(
                "SELECT id, match_score, resume_match_score, germany_readiness, source, created_at, analysis "
                "FROM jd_analyses ORDER BY created_at DESC LIMIT ?",
                (lim,),
            )
        rows = cursor.fetchall()
        conn.close()
        items = []
        for row in rows:
            analysis = row[6]
            if isinstance(analysis, str):
                analysis = json.loads(analysis)
            extraction = (analysis or {}).get("extraction") or {}
            items.append(
                {
                    "id": row[0],
                    "matchScore": row[1],
                    "resumeMatchScore": row[2],
                    "germanyReadiness": row[3],
                    "source": row[4],
                    "createdAt": row[5].isoformat() if hasattr(row[5], "isoformat") else str(row[5]),
                    "jobTitle": extraction.get("jobTitle"),
                    "company": extraction.get("company"),
                    "location": extraction.get("location"),
                    "analysis": analysis,
                }
            )
        return {"items": items, "count": len(items)}
    except Exception as e:
        print("JD history error:", e)
        return {"items": [], "count": 0}


@app.get("/api/career/jd/history/{analysis_id}")
def jd_history_detail(analysis_id: str):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        if IS_POSTGRES:
            cursor.execute("SELECT analysis FROM jd_analyses WHERE id = %s", (analysis_id,))
        else:
            cursor.execute("SELECT analysis FROM jd_analyses WHERE id = ?", (analysis_id,))
        row = cursor.fetchone()
        conn.close()
        if not row:
            raise HTTPException(status_code=404, detail="Analysis not found")
        analysis = row[0]
        return analysis if isinstance(analysis, dict) else json.loads(analysis)
    except HTTPException:
        raise
    except Exception as e:
        print("JD history detail error:", e)
        raise HTTPException(status_code=500, detail="Failed to load analysis")


@app.get("/api/career/jd/resumes")
def jd_resume_versions():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, label, created_at, LENGTH(raw_text) FROM resume_versions ORDER BY created_at DESC LIMIT 50"
        )
        rows = cursor.fetchall()
        conn.close()
        return {
            "items": [
                {
                    "id": r[0],
                    "label": r[1],
                    "createdAt": r[2].isoformat() if hasattr(r[2], "isoformat") else str(r[2]),
                    "charCount": r[3],
                }
                for r in rows
            ]
        }
    except Exception as e:
        print("Resume versions error:", e)
        return {"items": []}


# --- ElevenLabs German TTS ---
class TTSRequest(BaseModel):
    text: str
    voiceId: Optional[str] = None
    modelId: Optional[str] = None


@app.get("/api/tts/status")
def tts_status():
    return {
        "configured": elevenlabs_configured(),
        "provider": "elevenlabs",
        "voiceId": os.getenv("ELEVENLABS_VOICE_ID") or "EXAVITQu4vr4xnSDxMaL",
        "modelId": os.getenv("ELEVENLABS_MODEL_ID") or "eleven_multilingual_v2",
        "language": "de",
    }


@app.post("/api/tts/speak")
def tts_speak(req: TTSRequest):
    if not elevenlabs_configured():
        raise HTTPException(status_code=503, detail="ElevenLabs is not configured on the server.")
    try:
        audio, content_type = synthesize_speech(req.text, req.voiceId, req.modelId)
        return Response(
            content=audio,
            media_type=content_type or "audio/mpeg",
            headers={
                "Cache-Control": "no-store",
                "X-TTS-Provider": "elevenlabs",
            },
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        print("ElevenLabs TTS error:", e)
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        print("TTS route error:", e)
        raise HTTPException(status_code=500, detail="Speech synthesis failed")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
