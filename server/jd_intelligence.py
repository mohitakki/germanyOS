"""
JD Intelligence — Germany OS career analysis engine.

Primary AI: Anthropic Claude
Fallback AI: Google Gemini
Offline: deterministic skill extraction grounded in the uploaded JD text.
"""
from __future__ import annotations

import json
import os
import re
import uuid
from collections import Counter
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

# ---------------------------------------------------------------------------
# Skill ontology (used for offline extraction + validation)
# ---------------------------------------------------------------------------

SKILL_CATALOG: Dict[str, List[str]] = {
    "React": ["react", "react.js", "reactjs"],
    "TypeScript": ["typescript", "ts"],
    "JavaScript": ["javascript", "js ", "es6", "es2015"],
    "Node.js": ["node.js", "nodejs", "node "],
    "Python": ["python", "django", "fastapi", "flask"],
    "Java": [" java", "spring boot", "jvm"],
    "Go": ["golang", " go "],
    "Rust": ["rust"],
    "C#": ["c#", ".net", "dotnet"],
    "Kotlin": ["kotlin"],
    "Swift": ["swift"],
    "Redux": ["redux", "rtk query"],
    "Next.js": ["next.js", "nextjs"],
    "Vue": ["vue.js", "vuejs", " vue "],
    "Angular": ["angular"],
    "REST API": ["rest api", "restful", "rest "],
    "GraphQL": ["graphql"],
    "Docker": ["docker", "container"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services", "ec2", "s3", "lambda"],
    "Azure": ["azure"],
    "GCP": ["gcp", "google cloud"],
    "CI/CD": ["ci/cd", "github actions", "gitlab ci", "jenkins", "circleci"],
    "PostgreSQL": ["postgresql", "postgres", "psql"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongodb", "mongo"],
    "Redis": ["redis"],
    "Elasticsearch": ["elasticsearch", "elastic search"],
    "Kafka": ["kafka"],
    "Terraform": ["terraform"],
    "Linux": ["linux", "unix"],
    "Git": ["git ", "github", "gitlab"],
    "Testing": ["jest", "pytest", "cypress", "playwright", "unit test", "integration test", "tdd"],
    "System Design": ["system design", "distributed systems", "scalability", "microservices"],
    "Machine Learning": ["machine learning", "ml ", "deep learning", "pytorch", "tensorflow"],
    "AI": [" llm", "openai", "langchain", "generative ai", "ai/ml"],
    "Tailwind": ["tailwind"],
    "HTML/CSS": ["html", "css"],
    "Agile": ["agile", "scrum", "kanban"],
}

SOFT_SKILLS = [
    "communication",
    "teamwork",
    "collaboration",
    "leadership",
    "problem solving",
    "ownership",
    "mentoring",
    "stakeholder",
    "self-driven",
    "proactive",
    "adaptability",
    "critical thinking",
]

COMMON_RESUME_SKILLS = {
    "React",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Python",
    "REST API",
    "Git",
    "HTML/CSS",
    "Redux",
    "Docker",
}


def _utcnow() -> str:
    return datetime.now(timezone.utc).isoformat()


def _new_id(prefix: str = "jd") -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


def _normalize(text: str) -> str:
    return f" {text.lower()} "


def extract_skills_from_text(text: str) -> List[str]:
    hay = _normalize(text)
    found: List[str] = []
    for skill, aliases in SKILL_CATALOG.items():
        if any(alias in hay for alias in aliases):
            found.append(skill)
    return found


def extract_soft_skills(text: str) -> List[str]:
    hay = text.lower()
    return [s.title() for s in SOFT_SKILLS if s in hay]


def detect_language_requirement(text: str, language: str) -> str:
    hay = text.lower()
    lang = language.lower()
    patterns = [
        (rf"{lang}\s*(language)?\s*(level)?\s*[:=]?\s*(c1|c2|b2|b1|a2|a1|fluent|native|business)", 1),
        (rf"(c1|c2|b2|b1|a2|a1|fluent|native)\s+{lang}", 1),
        (rf"{lang}\s+(c1|c2|b2|b1|a2|a1|fluent|native|business)", 1),
    ]
    for pat, _ in patterns:
        m = re.search(pat, hay)
        if m:
            for g in m.groups():
                if g and g.upper() in {"A1", "A2", "B1", "B2", "C1", "C2"}:
                    return g.upper()
                if g in {"fluent", "native", "business"}:
                    return g.title()
    if lang in hay:
        return "Mentioned"
    return "Not specified"


def detect_seniority(text: str) -> str:
    hay = text.lower()
    if any(k in hay for k in ["principal", "staff", "lead", "architect"]):
        return "Senior / Lead"
    if "senior" in hay or "sr." in hay:
        return "Senior"
    if "junior" in hay or "entry" in hay or "werkstudent" in hay:
        return "Junior"
    if "mid" in hay or "medior" in hay:
        return "Mid-level"
    return "Mid-level"


def detect_experience_years(text: str) -> str:
    m = re.search(r"(\d+)\+?\s*(\+|years?|jahre|yrs?)", text.lower())
    if m:
        return f"{m.group(1)}+ years"
    return "Not specified"


def detect_title(text: str) -> str:
    first = text.strip().splitlines()[0].strip() if text.strip() else ""
    if 3 < len(first) < 120:
        return first[:100]
    for pattern in [
        r"(?:job title|position|role)\s*[:\-]\s*(.+)",
        r"(senior|junior|mid[- ]?level)?\s*(software|backend|frontend|full[- ]?stack|devops|data)\s*(engineer|developer|architect)",
    ]:
        m = re.search(pattern, text, re.I)
        if m:
            return m.group(0).strip()[:100]
    return "Software Engineer"


def detect_company(text: str) -> str:
    m = re.search(r"(?:company|firma|unternehmen)\s*[:\-]\s*(.+)", text, re.I)
    if m:
        return m.group(1).strip().splitlines()[0][:80]
    return "Not specified"


def detect_location(text: str) -> str:
    cities = [
        "Berlin",
        "Munich",
        "München",
        "Hamburg",
        "Frankfurt",
        "Cologne",
        "Köln",
        "Stuttgart",
        "Düsseldorf",
        "Leipzig",
        "Remote",
        "Hybrid",
    ]
    for city in cities:
        if city.lower() in text.lower():
            return city
    m = re.search(r"(?:location|standort|ort)\s*[:\-]\s*(.+)", text, re.I)
    if m:
        return m.group(1).strip().splitlines()[0][:80]
    return "Germany"


def skill_match_score(skill: str, resume_text: str, profile_skills: Optional[List[str]] = None) -> int:
    profile = set(profile_skills or [])
    hay = _normalize(resume_text or "")
    aliases = SKILL_CATALOG.get(skill, [skill.lower()])
    if skill in COMMON_RESUME_SKILLS or skill in profile:
        base = 85
    elif any(a in hay for a in aliases):
        base = 90
    else:
        base = 25
    # Slight boost for ubiquitous frontend stack when resume empty but skill common
    if not resume_text and skill in COMMON_RESUME_SKILLS:
        return 78
    if not resume_text and skill not in COMMON_RESUME_SKILLS:
        return min(base, 35)
    return max(0, min(100, base))


def build_offline_analysis(
    jd_text: str,
    resume_text: str = "",
    profile_skills: Optional[List[str]] = None,
) -> Dict[str, Any]:
    skills = extract_skills_from_text(jd_text)
    soft = extract_soft_skills(jd_text)
    german = detect_language_requirement(jd_text, "german")
    english = detect_language_requirement(jd_text, "english")

    preferred = [s for s in skills if s in {"AWS", "Azure", "GCP", "Kubernetes", "Machine Learning", "AI", "Kafka"}]
    required = [s for s in skills if s not in preferred]
    if not required and skills:
        required = skills[: max(1, len(skills) - len(preferred))]

    breakdown = []
    for skill in skills:
        score = skill_match_score(skill, resume_text, profile_skills)
        breakdown.append({"skill": skill, "score": score})

    # Language scores
    german_score = {"C2": 95, "C1": 85, "B2": 70, "B1": 55, "A2": 35, "A1": 20}.get(
        german if german in {"A1", "A2", "B1", "B2", "C1", "C2"} else "",
        55 if german != "Not specified" else 70,
    )
    breakdown.append({"skill": "German", "score": german_score if german != "Not specified" else 70})

    interview_readiness = int(
        round(
            (
                sum(b["score"] for b in breakdown) / max(1, len(breakdown)) * 0.7
                + (65 if resume_text else 45) * 0.3
            )
        )
    )
    breakdown.append({"skill": "Interview Readiness", "score": interview_readiness})

    overall = int(round(sum(b["score"] for b in breakdown) / max(1, len(breakdown))))

    strong = [b["skill"] for b in breakdown if b["score"] >= 75 and b["skill"] not in {"German", "Interview Readiness"}]
    improve = [b["skill"] for b in breakdown if 40 <= b["score"] < 75 and b["skill"] not in {"German", "Interview Readiness"}]
    missing = [b["skill"] for b in breakdown if b["score"] < 40 and b["skill"] not in {"German", "Interview Readiness"}]
    priority = missing + improve

    roadmap = []
    week = 1
    for skill in priority[:6]:
        why = f"Appears in this JD as a required or preferred skill — closing this gap raises your match score."
        roadmap.append({"week": week, "focus": skill, "why": why, "tasks": [f"Study core {skill} concepts", f"Build a small project using {skill}"]})
        week += 1
    if not roadmap:
        roadmap = [
            {
                "week": 1,
                "focus": "German tech interview phrases",
                "why": "Even with a strong skill match, German interview readiness improves offer conversion.",
                "tasks": ["Practice Selbstvorstellung", "Learn salary negotiation phrases"],
            }
        ]

    # Interview questions grounded in extracted skills
    questions: Dict[str, List[str]] = {
        "React": [],
        "Backend": [],
        "Database": [],
        "System Design": [],
        "Behavioral": [
            "Tell me about a production incident you owned end-to-end.",
            "Why do you want to work in Germany, and why this company?",
        ],
        "German": [],
    }
    if "React" in skills or "Next.js" in skills:
        questions["React"] = [
            "How do you manage server state vs client state in React?",
            "Explain React rendering performance optimizations you have used.",
        ]
    if any(s in skills for s in ["Node.js", "Python", "Java", "Go", "REST API"]):
        questions["Backend"] = [
            "Design a rate-limited REST API for this product domain.",
            "How do you structure error handling and observability in production services?",
        ]
    if any(s in skills for s in ["PostgreSQL", "MySQL", "MongoDB", "Redis"]):
        questions["Database"] = [
            "How would you index the hottest queries for this role's data model?",
            "Compare SQL vs NoSQL for the systems described in this JD.",
        ]
    if "System Design" in skills or "AWS" in skills or "Docker" in skills:
        questions["System Design"] = [
            "Design a scalable architecture that matches the stack in this job description.",
            "How would you deploy and monitor this service in production?",
        ]
    if german != "Not specified":
        questions["German"] = [
            "Stellen Sie sich bitte kurz vor.",
            "Warum möchten Sie in Deutschland arbeiten?",
            "Erklären Sie ein technisches Projekt aus Ihrem Lebenslauf.",
        ]

    # Resume analysis
    resume_hay = _normalize(resume_text)
    missing_keywords = []
    for skill in required:
        aliases = SKILL_CATALOG.get(skill, [skill.lower()])
        if resume_text and not any(a in resume_hay for a in aliases):
            missing_keywords.append(skill)
        elif not resume_text and skill not in COMMON_RESUME_SKILLS:
            missing_keywords.append(skill)

    resume_match = int(
        round(
            100
            - (len(missing_keywords) / max(1, len(required))) * 55
            - (10 if not resume_text else 0)
        )
    )
    resume_match = max(15, min(98, resume_match))

    technologies = [s for s in skills if s in {"React", "TypeScript", "JavaScript", "Node.js", "Python", "Java", "Go", "Next.js", "Vue", "Angular"}]
    frameworks = [s for s in skills if s in {"React", "Next.js", "Vue", "Angular", "Redux", "Tailwind"}]
    databases = [s for s in skills if s in {"PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch"}]
    cloud = [s for s in skills if s in {"AWS", "Azure", "GCP"}]
    devops = [s for s in skills if s in {"Docker", "Kubernetes", "CI/CD", "Terraform", "Linux", "Git"}]
    testing = [s for s in skills if s == "Testing"]
    aiml = [s for s in skills if s in {"Machine Learning", "AI"}]

    daily_mission = {
        "title": f"Learn {priority[0]}" if priority else "Polish Lebenslauf keywords",
        "reason": (
            f"Closing '{priority[0]}' is the highest-leverage gap for this JD."
            if priority
            else "Your skills already align — strengthen ATS keywords next."
        ),
        "skill": priority[0] if priority else "Resume",
    }

    cover_letter = _germany_cover_letter(
        title=detect_title(jd_text),
        company=detect_company(jd_text),
        strong=strong,
        missing=missing_keywords[:3],
        has_resume=bool(resume_text.strip()),
    )

    germany_readiness = int(
        round(
            overall * 0.28
            + resume_match * 0.18
            + interview_readiness * 0.18
            + german_score * 0.16
            + (70 if strong else 40) * 0.1
            + 50 * 0.1  # projects / applications placeholder baseline
        )
    )

    return {
        "id": _new_id("analysis"),
        "createdAt": _utcnow(),
        "source": "offline",
        "extraction": {
            "jobTitle": detect_title(jd_text),
            "company": detect_company(jd_text),
            "location": detect_location(jd_text),
            "seniority": detect_seniority(jd_text),
            "requiredExperience": detect_experience_years(jd_text),
            "requiredSkills": required,
            "preferredSkills": preferred,
            "softSkills": soft or ["Communication", "Ownership"],
            "languages": [x for x in [f"German ({german})", f"English ({english})"] if "Not specified" not in x]
            or ["English (Mentioned)"],
            "germanRequirement": german,
            "englishRequirement": english,
            "technologies": technologies,
            "frameworks": frameworks,
            "database": databases,
            "cloud": cloud,
            "devops": devops,
            "testing": testing,
            "aiMl": aiml,
        },
        "matchScore": {
            "overall": overall,
            "breakdown": breakdown,
            "interviewReadiness": interview_readiness,
        },
        "skillGap": {
            "alreadyStrong": strong,
            "needsImprovement": improve,
            "missing": missing,
            "priorityOrder": priority,
        },
        "learningRoadmap": roadmap,
        "interviewQuestions": questions,
        "resumeAnalysis": {
            "resumeMatchScore": resume_match,
            "missingKeywords": missing_keywords,
            "weakExperience": [
                "Quantify impact with metrics tied to this JD's stack."
                if resume_text
                else "No resume provided — paste a Lebenslauf to unlock precise ATS scoring."
            ],
            "weakProjects": [
                f"Add a project showcasing {missing[0]}."
                if missing
                else "Highlight production ownership matching this role."
            ],
            "atsSuggestions": [
                f"Include keyword: {kw}" for kw in missing_keywords[:8]
            ]
            or ["Mirror exact technology names from the JD in your skills section."],
        },
        "coverLetter": cover_letter,
        "dailyMission": daily_mission,
        "germanyReadiness": {
            "score": germany_readiness,
            "factors": {
                "germanLevel": german_score,
                "codingSkills": overall,
                "jdMatch": overall,
                "resume": resume_match,
                "projects": 55 if strong else 35,
                "interview": interview_readiness,
                "applications": 40,
                "consistency": 50,
            },
        },
    }


def _germany_cover_letter(
    title: str,
    company: str,
    strong: List[str],
    missing: List[str],
    has_resume: bool,
) -> str:
    company_line = company if company != "Not specified" else "your company"
    skills_line = ", ".join(strong[:4]) if strong else "software engineering fundamentals"
    honesty = (
        f"I am actively deepening {', '.join(missing[:2])} to match your stack."
        if missing
        else "My recent work maps closely to the responsibilities in your posting."
    )
    evidence = (
        "Based on the experience described in my attached Lebenslauf"
        if has_resume
        else "Based on the skills I can substantiate from my background"
    )
    return (
        f"Sehr geehrte Damen und Herren,\n\n"
        f"I am applying for the {title} role at {company_line}. "
        f"{evidence}, I bring hands-on experience with {skills_line}. "
        f"{honesty} "
        f"I am motivated to contribute to Germany's engineering ecosystem and grow with your team.\n\n"
        f"I would welcome the opportunity to discuss how I can support your product goals.\n\n"
        f"Mit freundlichen Grüßen\n"
        f"[Your Name]"
    )


ANALYSIS_JSON_SCHEMA_HINT = """
Return ONLY valid JSON with this exact shape:
{
  "extraction": {
    "jobTitle": string,
    "company": string,
    "location": string,
    "seniority": string,
    "requiredExperience": string,
    "requiredSkills": string[],
    "preferredSkills": string[],
    "softSkills": string[],
    "languages": string[],
    "germanRequirement": string,
    "englishRequirement": string,
    "technologies": string[],
    "frameworks": string[],
    "database": string[],
    "cloud": string[],
    "devops": string[],
    "testing": string[],
    "aiMl": string[]
  },
  "matchScore": {
    "overall": number,
    "breakdown": [{"skill": string, "score": number}],
    "interviewReadiness": number
  },
  "skillGap": {
    "alreadyStrong": string[],
    "needsImprovement": string[],
    "missing": string[],
    "priorityOrder": string[]
  },
  "learningRoadmap": [{"week": number, "focus": string, "why": string, "tasks": string[]}],
  "interviewQuestions": {
    "React": string[],
    "Backend": string[],
    "Database": string[],
    "System Design": string[],
    "Behavioral": string[],
    "German": string[]
  },
  "resumeAnalysis": {
    "resumeMatchScore": number,
    "missingKeywords": string[],
    "weakExperience": string[],
    "weakProjects": string[],
    "atsSuggestions": string[]
  },
  "coverLetter": string,
  "dailyMission": {"title": string, "reason": string, "skill": string},
  "germanyReadiness": {
    "score": number,
    "factors": {
      "germanLevel": number,
      "codingSkills": number,
      "jdMatch": number,
      "resume": number,
      "projects": number,
      "interview": number,
      "applications": number,
      "consistency": number
    }
  }
}
"""


def build_analysis_prompt(jd_texts: List[str], resume_text: str = "") -> str:
    numbered = "\n\n".join([f"--- JD {i+1} ---\n{t}" for i, t in enumerate(jd_texts)])
    resume_block = resume_text.strip() or "(No resume provided — estimate carefully and do not invent experience.)"
    return f"""You are the Germany OS Career Coach — an AI built only for earning in Germany or preparing for Germany.
Philosophy: Essentialism. Never give generic advice. Every recommendation must come directly from the uploaded Job Description(s).
Do NOT hallucinate experience in the cover letter. Only reference skills that can be inferred from the resume text or mark gaps honestly.

JOB DESCRIPTION(S):
{numbered}

RESUME / LEBENSLAUF:
{resume_block}

Analyze thoroughly for the German tech job market.
If multiple JDs are provided, base match/gaps on the combined signal and still fill the single-JD schema using the dominant/first JD for title/company fields.
Include German interview questions only if German is required.
{ANALYSIS_JSON_SCHEMA_HINT}
"""


def _parse_json_response(text: str) -> Dict[str, Any]:
    text = text.strip()
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError("No JSON object in model response")
    return json.loads(text[start : end + 1])


def analyze_with_claude(prompt: str) -> Optional[Dict[str, Any]]:
    api_key = os.getenv("ANTHROPIC_API_KEY") or os.getenv("CLAUDE_API_KEY")
    if not api_key or api_key.startswith("your_"):
        return None
    try:
        import anthropic

        client = anthropic.Anthropic(api_key=api_key)
        model = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")
        msg = client.messages.create(
            model=model,
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )
        text = "".join(getattr(block, "text", "") for block in msg.content)
        data = _parse_json_response(text)
        data["source"] = "claude"
        return data
    except Exception as e:
        print("Claude JD analysis error:", e)
        return None


def analyze_with_gemini(prompt: str, gemini_client: Any) -> Optional[Dict[str, Any]]:
    if not gemini_client:
        return None
    try:
        from google.genai import types

        response = gemini_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        data = _parse_json_response(response.text or "")
        data["source"] = "gemini"
        return data
    except Exception as e:
        print("Gemini JD analysis error:", e)
        return None


def ensure_analysis_shape(data: Dict[str, Any], jd_text: str, resume_text: str) -> Dict[str, Any]:
    """Fill missing fields from offline engine so the UI never breaks."""
    base = build_offline_analysis(jd_text, resume_text)
    for key in base:
        if key not in data or data[key] in (None, "", [], {}):
            data[key] = base[key]
    # nested fill for critical objects
    for key in ("extraction", "matchScore", "skillGap", "resumeAnalysis", "germanyReadiness", "dailyMission"):
        if not isinstance(data.get(key), dict):
            data[key] = base[key]
        else:
            for sub, val in base[key].items():
                if sub not in data[key] or data[key][sub] in (None, ""):
                    data[key][sub] = val
    if not isinstance(data.get("learningRoadmap"), list) or not data["learningRoadmap"]:
        data["learningRoadmap"] = base["learningRoadmap"]
    if not isinstance(data.get("interviewQuestions"), dict):
        data["interviewQuestions"] = base["interviewQuestions"]
    if not data.get("coverLetter"):
        data["coverLetter"] = base["coverLetter"]
    data.setdefault("id", _new_id("analysis"))
    data.setdefault("createdAt", _utcnow())
    data.setdefault("source", data.get("source", "offline"))
    return data


def analyze_job_descriptions(
    jd_texts: List[str],
    resume_text: str = "",
    gemini_client: Any = None,
    profile_skills: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cleaned = [t.strip() for t in jd_texts if t and t.strip()]
    if not cleaned:
        raise ValueError("At least one job description is required")

    prompt = build_analysis_prompt(cleaned, resume_text)
    data = analyze_with_claude(prompt)
    if data is None:
        data = analyze_with_gemini(prompt, gemini_client)
    if data is None:
        data = build_offline_analysis(cleaned[0], resume_text, profile_skills)
        # If multiple JDs offline, attach aggregate insights
        if len(cleaned) > 1:
            data["multiJd"] = aggregate_technology_frequency(cleaned)
    else:
        data = ensure_analysis_shape(data, cleaned[0], resume_text)
        if len(cleaned) > 1:
            data["multiJd"] = aggregate_technology_frequency(cleaned)

    data["jdCount"] = len(cleaned)
    data["jdTexts"] = cleaned
    data["resumeProvided"] = bool(resume_text.strip())
    return data


def aggregate_technology_frequency(jd_texts: List[str]) -> Dict[str, Any]:
    n = max(1, len(jd_texts))
    skill_counter: Counter = Counter()
    preferred_counter: Counter = Counter()
    soft_counter: Counter = Counter()

    for text in jd_texts:
        skills = extract_skills_from_text(text)
        soft = extract_soft_skills(text)
        for s in skills:
            skill_counter[s] += 1
            if s in {"AWS", "Azure", "GCP", "Kubernetes", "Machine Learning", "AI", "Kafka", "Terraform"}:
                preferred_counter[s] += 1
        for s in soft:
            soft_counter[s] += 1

    def pct_list(counter: Counter, limit: int = 10) -> List[Dict[str, Any]]:
        return [
            {"skill": skill, "frequency": round(count / n * 100), "count": count}
            for skill, count in counter.most_common(limit)
        ]

    tech_freq = [
        {"skill": skill, "frequency": round(count / n * 100), "count": count}
        for skill, count in skill_counter.most_common(20)
    ]

    return {
        "jdCount": n,
        "technologyFrequency": tech_freq,
        "topRequiredSkills": pct_list(skill_counter, 10),
        "topNiceToHaveSkills": pct_list(preferred_counter, 10),
        "topSoftSkills": pct_list(soft_counter, 10)
        or [
            {"skill": "Communication", "frequency": 100, "count": n},
            {"skill": "Ownership", "frequency": 80, "count": max(1, n - 1)},
        ],
    }


def compute_unified_germany_readiness(
    analysis: Dict[str, Any],
    extras: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    extras = extras or {}
    factors = dict(analysis.get("germanyReadiness", {}).get("factors", {}))
    factors["germanLevel"] = extras.get("germanLevel", factors.get("germanLevel", 50))
    factors["codingSkills"] = extras.get("codingSkills", factors.get("codingSkills", 50))
    factors["jdMatch"] = analysis.get("matchScore", {}).get("overall", factors.get("jdMatch", 50))
    factors["resume"] = analysis.get("resumeAnalysis", {}).get("resumeMatchScore", factors.get("resume", 50))
    factors["projects"] = extras.get("projects", factors.get("projects", 45))
    factors["interview"] = analysis.get("matchScore", {}).get(
        "interviewReadiness", factors.get("interview", 50)
    )
    factors["applications"] = extras.get("applications", factors.get("applications", 40))
    factors["consistency"] = extras.get("consistency", factors.get("consistency", 50))

    weights = {
        "germanLevel": 0.18,
        "codingSkills": 0.14,
        "jdMatch": 0.18,
        "resume": 0.12,
        "projects": 0.1,
        "interview": 0.12,
        "applications": 0.08,
        "consistency": 0.08,
    }
    score = int(round(sum(float(factors.get(k, 0)) * w for k, w in weights.items())))
    score = max(0, min(100, score))
    return {"score": score, "factors": factors}
