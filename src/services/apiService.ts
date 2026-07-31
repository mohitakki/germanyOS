import type {
  GermanLevel,
  GrammarTopic,
  MissionTask,
  RAGResource,
  UserStats,
  VocabWord,
} from '../types';
import {
  INITIAL_GRAMMAR,
  INITIAL_RAG_RESOURCES,
  INITIAL_STATS,
  INITIAL_TASKS,
  INITIAL_VOCABULARY,
} from '../data/mockData';
import {
  loadGrammar,
  loadRAGResources,
  loadStats,
  loadTasks,
  loadVocab,
  saveStats,
  saveTasks,
  saveVocab,
} from './storageService';

const BACKEND_API_URL =
  import.meta.env.VITE_BACKEND_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8000/api');

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`API ${path} unavailable:`, err);
    return null;
  }
}

function mergeStats(partial: Partial<UserStats> | null): UserStats {
  return {
    ...INITIAL_STATS,
    ...loadStats(),
    ...(partial || {}),
    vocabTarget: partial?.vocabTarget ?? INITIAL_STATS.vocabTarget,
    speakingTarget: partial?.speakingTarget ?? INITIAL_STATS.speakingTarget,
    grammarAccuracy: partial?.grammarAccuracy ?? INITIAL_STATS.grammarAccuracy,
    weeklyHours: partial?.weeklyHours ?? INITIAL_STATS.weeklyHours,
    lastActiveDate: partial?.lastActiveDate ?? new Date().toISOString().split('T')[0],
  };
}

export async function fetchStatsFromApi(): Promise<UserStats> {
  const data = await apiFetch<Partial<UserStats>>('/stats');
  if (data) {
    const merged = mergeStats(data);
    saveStats(merged);
    return merged;
  }
  return loadStats();
}

export async function persistStatsToApi(stats: UserStats): Promise<void> {
  saveStats(stats);
  await apiFetch('/stats', {
    method: 'POST',
    body: JSON.stringify({
      streakDays: stats.streakDays,
      currentLevel: stats.currentLevel,
      vocabLearned: stats.vocabLearned,
      speakingMinutes: stats.speakingMinutes,
      interviewReadiness: stats.interviewReadiness,
      grammarAccuracy: stats.grammarAccuracy,
      weeklyHours: stats.weeklyHours,
    }),
  });
}

export async function fetchTasksFromApi(): Promise<MissionTask[]> {
  const data = await apiFetch<MissionTask[]>('/tasks');
  if (data?.length) {
    saveTasks(data);
    return data;
  }
  return loadTasks();
}

export async function persistTasksToApi(tasks: MissionTask[]): Promise<void> {
  saveTasks(tasks);
  await apiFetch('/tasks', {
    method: 'PUT',
    body: JSON.stringify(tasks),
  });
}

export async function fetchVocabFromApi(): Promise<VocabWord[]> {
  const data = await apiFetch<VocabWord[]>('/vocab');
  if (data?.length) {
    saveVocab(data);
    return data;
  }
  return loadVocab();
}

export async function persistVocabToApi(vocab: VocabWord[]): Promise<void> {
  saveVocab(vocab);
  await apiFetch('/vocab', {
    method: 'PUT',
    body: JSON.stringify(vocab),
  });
}

export async function fetchGrammarFromApi(): Promise<GrammarTopic[]> {
  const data = await apiFetch<GrammarTopic[]>('/grammar');
  if (data?.length) return data;
  return loadGrammar();
}

export async function fetchResourcesFromApi(): Promise<RAGResource[]> {
  const data = await apiFetch<RAGResource[]>('/resources');
  if (data?.length) return data;
  return loadRAGResources();
}

export interface AnalyticsPayload {
  weeklyData: { day: string; hours: number; vocab: number }[];
  retentionRate: number;
  consistencyIndex: number;
  weeklyHours: number;
  interviewReadiness: number;
  streakDays: number;
  currentLevel: GermanLevel;
}

export async function fetchAnalyticsFromApi(stats: UserStats): Promise<AnalyticsPayload> {
  const data = await apiFetch<AnalyticsPayload>('/analytics');
  if (data) return data;

  const baseHours = Math.max(0.5, stats.weeklyHours / 7);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return {
    weeklyData: days.map((day, i) => ({
      day,
      hours: Math.round((baseHours + (i % 3) * 0.3) * 10) / 10,
      vocab: Math.max(5, Math.round(stats.vocabLearned / 10) + (i % 4) * 2),
    })),
    retentionRate: Math.min(99, Math.round(70 + stats.grammarAccuracy * 0.2)),
    consistencyIndex: Math.min(99, 60 + stats.streakDays * 3),
    weeklyHours: stats.weeklyHours,
    interviewReadiness: stats.interviewReadiness,
    streakDays: stats.streakDays,
    currentLevel: stats.currentLevel,
  };
}

export interface CareerContent {
  salaries: { role: string; junior: string; mid: string; senior: string }[];
  interviewQuestions: { de: string; en: string }[];
  checklist: { id: string; label: string; done: boolean }[];
  quote: { german: string; author: string; english: string };
}

export async function fetchCareerFromApi(): Promise<CareerContent | null> {
  return apiFetch<CareerContent>('/career');
}

export async function fetchDashboardQuote(): Promise<{
  german: string;
  author: string;
  english: string;
}> {
  const data = await apiFetch<{ german: string; author: string; english: string }>('/quote');
  if (data) return data;
  return {
    german:
      'Der langsamste Mensch, der sein Ziel nicht aus den Augen verliert, geht noch immer geschwinder als Ihr, der ohne Ziel umherirrt.',
    author: 'Gotthold Ephraim Lessing',
    english:
      'The slowest person who does not lose sight of their goal still moves faster than one who wanders aimlessly without a goal.',
  };
}

export async function fetchSpeakingPrompts(): Promise<string[]> {
  const data = await apiFetch<{ prompts: string[] }>('/speaking/prompts');
  if (data?.prompts?.length) return data.prompts;
  return [
    'Stellen Sie sich bitte kurz vor. (Please introduce yourself briefly.)',
    'Warum möchten Sie in Deutschland als Software-Entwickler arbeiten?',
    'Erzählen Sie von einem schwierigen technischen Problem in Ihrem letzten Projekt.',
  ];
}

/** Seed helpers for first-run offline */
export const SEED = {
  stats: INITIAL_STATS,
  tasks: INITIAL_TASKS,
  vocab: INITIAL_VOCABULARY,
  grammar: INITIAL_GRAMMAR,
  resources: INITIAL_RAG_RESOURCES,
};
