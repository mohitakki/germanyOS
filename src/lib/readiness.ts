import type { GermanLevel, MissionTask, UserStats, VocabWord } from '../types';

export const A1_VOCAB_TARGET = 600;

const LEVEL_WEIGHT: Record<GermanLevel, number> = {
  A1: 10,
  A2: 25,
  B1: 45,
  B2: 65,
  C1: 85,
};

export interface ReadinessBreakdown {
  germanLevel: number;
  interview: number;
  resume: number;
  linkedin: number;
  applications: number;
  speaking: number;
  coding: number;
  consistency: number;
  total: number;
}

/**
 * Master Germany Readiness score (0–100).
 * Weighted toward language + interview + consistency for an SE path.
 */
export function computeGermanyReadiness(
  stats: UserStats,
  tasks: MissionTask[],
  vocab: VocabWord[],
  extras?: Partial<{ resumeDone: boolean; linkedinDone: boolean; applicationsSent: number; codingPrep: number }>
): ReadinessBreakdown {
  const germanLevel = LEVEL_WEIGHT[stats.currentLevel] ?? 10;

  const interview = Math.min(100, stats.interviewReadiness);

  const resume = extras?.resumeDone ? 80 : Math.min(60, stats.interviewReadiness * 0.5);
  const linkedin = extras?.linkedinDone ? 70 : 20;
  const applications = Math.min(100, (extras?.applicationsSent ?? 0) * 20);

  const speakingTarget = Math.max(1, stats.speakingTarget);
  const speaking = Math.min(100, Math.round((stats.speakingMinutes / speakingTarget) * 100));

  const codingFromTasks = tasks.filter((t) => t.category === 'Coding' && t.completed).length > 0 ? 40 : 10;
  const coding = extras?.codingPrep ?? codingFromTasks;

  const consistency = Math.min(100, 20 + stats.streakDays * 8);

  const vocabBonus = Math.min(15, Math.round((vocab.filter((v) => v.mastered).length / Math.max(1, vocab.length)) * 15));

  const total = Math.round(
    germanLevel * 0.22 +
      interview * 0.18 +
      resume * 0.1 +
      linkedin * 0.08 +
      applications * 0.08 +
      speaking * 0.14 +
      coding * 0.08 +
      consistency * 0.12 +
      vocabBonus * 0.0
  );

  return {
    germanLevel,
    interview,
    resume,
    linkedin,
    applications,
    speaking,
    coding,
    consistency,
    total: Math.min(100, Math.max(0, total)),
  };
}

/** Visual progress bars for CEFR roadmap (0–100 fill). */
export function cefrRoadmap(current: GermanLevel): { level: GermanLevel; fill: number }[] {
  const order: GermanLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const idx = order.indexOf(current);
  return order.map((level, i) => {
    if (i < idx) return { level, fill: 100 };
    if (i === idx) {
      // Partial fill for current level based on position in journey
      const fills = [100, 55, 25, 8, 0];
      return { level, fill: fills[i] ?? 40 };
    }
    return { level, fill: 0 };
  });
}

export function greetingKey(): 'coach.morning' | 'coach.afternoon' | 'coach.evening' {
  const h = new Date().getHours();
  if (h < 12) return 'coach.morning';
  if (h < 18) return 'coach.afternoon';
  return 'coach.evening';
}
