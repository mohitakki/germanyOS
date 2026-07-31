"""
RAG (Retrieval-Augmented Generation) Vector Engine for Germany OS.
Indexes trusted Goethe-Institut curriculum, DW Learn German, and Germany Visa rules.
"""
from typing import List, Dict, Any
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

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

class RAGEngine:
    def __init__(self):
        self.docs = KNOWLEDGE_DOCUMENTS
        self.vectorizer = TfidfVectorizer(stop_words='english')
        corpus = [f"{d['title']} {d['category']} {d['content']}" for d in self.docs]
        self.doc_vectors = self.vectorizer.fit_transform(corpus)

    def query(self, search_text: str, top_k: int = 3) -> List[Dict[str, Any]]:
        query_vec = self.vectorizer.transform([search_text])
        similarities = cosine_similarity(query_vec, self.doc_vectors).flatten()
        top_indices = np.argsort(similarities)[::-1][:top_k]
        
        results = []
        for idx in top_indices:
            if similarities[idx] > 0.01:
                doc = self.docs[idx].copy()
                doc["score"] = float(round(similarities[idx], 4))
                results.append(doc)
        
        if not results:
            results = [self.docs[0], self.docs[4]]
            
        return results

rag_instance = RAGEngine()
