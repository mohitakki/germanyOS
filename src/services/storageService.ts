import type { UserStats, MissionTask, VocabWord, GrammarTopic, RAGResource } from '../types';
import { INITIAL_STATS, INITIAL_TASKS, INITIAL_VOCABULARY, INITIAL_GRAMMAR, INITIAL_RAG_RESOURCES } from '../data/mockData';

const KEYS = {
  STATS: 'germany_os_stats',
  TASKS: 'germany_os_tasks',
  VOCAB: 'germany_os_vocab',
  GRAMMAR: 'germany_os_grammar',
  RAG: 'germany_os_rag',
};

export function loadStats(): UserStats {
  try {
    const raw = localStorage.getItem(KEYS.STATS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load stats:', e);
  }
  return INITIAL_STATS;
}

export function saveStats(stats: UserStats): void {
  try {
    localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats:', e);
  }
}

export function loadTasks(): MissionTask[] {
  try {
    const raw = localStorage.getItem(KEYS.TASKS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load tasks:', e);
  }
  return INITIAL_TASKS;
}

export function saveTasks(tasks: MissionTask[]): void {
  try {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks:', e);
  }
}

export function loadVocab(): VocabWord[] {
  try {
    const raw = localStorage.getItem(KEYS.VOCAB);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load vocab:', e);
  }
  return INITIAL_VOCABULARY;
}

export function saveVocab(vocab: VocabWord[]): void {
  try {
    localStorage.setItem(KEYS.VOCAB, JSON.stringify(vocab));
  } catch (e) {
    console.error('Failed to save vocab:', e);
  }
}

export function loadGrammar(): GrammarTopic[] {
  try {
    const raw = localStorage.getItem(KEYS.GRAMMAR);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load grammar:', e);
  }
  return INITIAL_GRAMMAR;
}

export function loadRAGResources(): RAGResource[] {
  try {
    const raw = localStorage.getItem(KEYS.RAG);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load RAG:', e);
  }
  return INITIAL_RAG_RESOURCES;
}
