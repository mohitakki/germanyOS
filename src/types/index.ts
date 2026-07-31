export type NavSection = 'dashboard' | 'learn' | 'speak' | 'career' | 'progress';

/** Nested tools inside Learn / Speak / etc. */
export type ToolId =
  | 'vocab'
  | 'grammar'
  | 'writing'
  | 'tutor'
  | 'rag'
  | 'speaking'
  | 'mission'
  | 'analytics'
  | 'career';

/** @deprecated Prefer NavSection + ToolId. Kept for mission task targets. */
export type NavTab = NavSection | ToolId;

export type GermanLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type ScenarioMode =
  | 'office'
  | 'interview'
  | 'apartment'
  | 'daily'
  | 'networking'
  | 'restaurant'
  | 'airport'
  | 'hospital';

export interface MissionTask {
  id: string;
  category: 'Learn' | 'Practice' | 'Grammar' | 'Coding' | 'Career';
  title: string;
  detail: string;
  completed: boolean;
  targetTab: ToolId | NavSection;
}

export interface VocabWord {
  id: string;
  german: string;
  article?: 'der' | 'die' | 'das';
  plural?: string;
  english: string;
  category: 'Technology' | 'Office' | 'Interview' | 'Travel' | 'Housing' | 'Bank' | 'Healthcare' | 'Daily Life';
  exampleGerman: string;
  exampleEnglish: string;
  mastered: boolean;
}

export interface GrammarExercise {
  id: string;
  type: 'fill_blank' | 'translation' | 'multiple_choice';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  level: GermanLevel;
  summary: string;
  keyRule: string;
  exercises: GrammarExercise[];
}

export interface WritingDraft {
  id: string;
  type: 'email' | 'cover_letter' | 'cv_bullet' | 'application';
  originalText: string;
  correctedText: string;
  explanation: string;
  tone: 'formal' | 'informal';
  createdAt: string;
}

export interface UserStats {
  streakDays: number;
  currentLevel: GermanLevel;
  vocabLearned: number;
  vocabTarget: number;
  speakingMinutes: number;
  speakingTarget: number;
  grammarAccuracy: number;
  interviewReadiness: number;
  weeklyHours: number;
  lastActiveDate: string;
}

export interface RAGResource {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  url?: string;
}
