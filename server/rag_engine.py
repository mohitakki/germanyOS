"""
Lightweight RAG (Retrieval-Augmented Generation) Vector Engine for Germany OS.
Pure Python standard library implementation without heavy dependencies (scikit-learn/scipy).
Fits within Vercel Serverless Function size limit (<15 MB vs 225 MB).
"""
import re
import math
from collections import Counter
from typing import List, Dict, Any

KNOWLEDGE_DOCUMENTS = [
    {
        "id": "goethe_a1_vocab",
        "title": "Goethe-Institut A1 Core Curriculum & Vocabulary",
        "category": "Goethe",
        "content": "A1 Level German covers basic greetings (Hallo, Guten Tag, Tschüss), personal details (Ich heiße Alex, ich komme aus Indien, ich wohne in Berlin), numbers 1-100, days of the week, and simple workplace terminology (der Entwickler, die Arbeit, der Code).",
    },
    {
        "id": "goethe_grammar_verbs",
        "title": "Goethe A1 Verb Conjugation Rules (Präsens)",
        "category": "Goethe",
        "content": "In German present tense, regular verb stems take endings: ich -e (komme), du -st (kommst), er/sie/es -t (kommt), wir -en (kommen), ihr -t (kommt), sie/Sie -en (kommen). Irregular verbs: sein (ich bin, du bist, er ist) and haben (ich habe, du hast, er hat).",
    },
    {
        "id": "goethe_nebensaetze",
        "title": "Goethe B1/B2 Subordinate Clause Word Order (Nebensätze)",
        "category": "Goethe",
        "content": "Subordinate clauses introduced by conjunctions like 'weil' (because), 'dass' (that), or 'wenn' (if) move the conjugated verb to the VERY END of the clause. Example: Ich lerne Deutsch, weil ich in Berlin arbeiten will.",
    },
    {
        "id": "dw_learn_articles",
        "title": "DW Nicos Weg - Definite and Indefinite Articles",
        "category": "DW Learn",
        "content": "German nouns have genders: Masculine (der / ein), Feminine (die / eine), Neuter (das / ein). In Akkusativ case, only masculine articles change: der -> den, ein -> einen.",
    },
    {
        "id": "visa_chancenkarte_2026",
        "title": "Make it in Germany - Opportunity Card (Chancenkarte) 2026",
        "category": "Visa Document",
        "content": "The Opportunity Card allows non-EU citizens to enter Germany for 1 year to seek employment. Point system: H+ University degree = 4 points; B1 German = 2 points; B2 German = 3 points; 2+ years relevant experience = 2 points; Age under 35 = 2 points. Total 6 points required.",
    },
    {
        "id": "blue_card_stem_salary",
        "title": "EU Blue Card Salary Thresholds for Software Engineers (2026)",
        "category": "Visa Document",
        "content": "Software engineers and IT specialists qualify for the EU Blue Card with a reduced salary threshold of €45,300 gross per year in Germany. IT professionals with 3+ years experience can get a Blue Card even without a formal university degree.",
    },
    {
        "id": "interview_tech_phrases",
        "title": "German Tech Interview Vocabulary & System Design",
        "category": "Interview Notes",
        "content": "Key terms for tech interviews in Germany: 'die skalierbare Architektur' (scalable architecture), 'die Fehlertoleranz' (fault tolerance), 'der Code-Review' (code review), 'das Standup-Meeting' (standup meeting), 'die Gehaltsvorstellung' (salary expectation).",
    },
]

def tokenize(text: str) -> List[str]:
    return [w.lower() for w in re.findall(r'\w+', text)]

class LightweightRAGEngine:
    def __init__(self):
        self.docs = KNOWLEDGE_DOCUMENTS
        self.num_docs = len(self.docs)
        self.doc_tokens = []
        self.doc_freqs = Counter()

        for d in self.docs:
            full_text = f"{d['title']} {d['category']} {d['content']}"
            tokens = set(tokenize(full_text))
            self.doc_tokens.append(tokenize(full_text))
            for token in tokens:
                self.doc_freqs[token] += 1

    def _tfidf_vector(self, tokens: List[str]) -> Dict[str, float]:
        tf = Counter(tokens)
        vec = {}
        total = len(tokens) or 1
        for term, count in tf.items():
            idf = math.log((self.num_docs + 1) / (self.doc_freqs.get(term, 0) + 1)) + 1
            vec[term] = (count / total) * idf
        return vec

    def _cosine_similarity(self, vec1: Dict[str, float], vec2: Dict[str, float]) -> float:
        common_terms = set(vec1.keys()) & set(vec2.keys())
        dot_product = sum(vec1[t] * vec2[t] for t in common_terms)
        norm1 = math.sqrt(sum(v ** 2 for v in vec1.values())) or 1.0
        norm2 = math.sqrt(sum(v ** 2 for v in vec2.values())) or 1.0
        return dot_product / (norm1 * norm2)

    def query(self, search_text: str, top_k: int = 3) -> List[Dict[str, Any]]:
        q_tokens = tokenize(search_text)
        q_vec = self._tfidf_vector(q_tokens)
        
        scored_docs = []
        for idx, doc in enumerate(self.docs):
            doc_vec = self._tfidf_vector(self.doc_tokens[idx])
            sim = self._cosine_similarity(q_vec, doc_vec)
            doc_copy = doc.copy()
            doc_copy["score"] = float(round(sim, 4))
            scored_docs.append((sim, doc_copy))
            
        scored_docs.sort(key=lambda x: x[0], reverse=True)
        results = [d for score, d in scored_docs[:top_k]]
        
        if not results or all(r["score"] == 0 for r in results):
            results = [self.docs[0], self.docs[4]]
            
        return results

rag_instance = LightweightRAGEngine()
