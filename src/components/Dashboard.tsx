import React, { useState } from 'react';
import type { MissionTask, NavSection, ToolId, UserStats, VocabWord } from '../types';
import { useLocale } from '../context/LocaleContext';
import { A1_VOCAB_TARGET, cefrRoadmap, computeGermanyReadiness, greetingKey } from '../lib/readiness';
import {
  addParkedIdea,
  loadParkingLot,
  removeParkedIdea,
  type ParkedIdea,
} from '../services/parkingLotService';
import {
  ArrowRight,
  Check,
  Circle,
  Flame,
  Gauge,
  Inbox,
  Timer,
  X as XIcon,
} from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  tasks: MissionTask[];
  vocabList: VocabWord[];
  onToggleTask: (id: string) => void;
  onNavigate: (section: NavSection, tool?: ToolId) => void;
  onStartFocus: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  tasks,
  vocabList,
  onToggleTask,
  onNavigate,
  onStartFocus,
}) => {
  const { t, userName } = useLocale();
  const readiness = computeGermanyReadiness(stats, tasks, vocabList);
  const roadmap = cefrRoadmap(stats.currentLevel);
  const completedCount = tasks.filter((task) => task.completed).length;
  const nextTask = tasks.find((task) => !task.completed);
  const masteredVocab = vocabList.filter((v) => v.mastered).length;

  const [ideas, setIdeas] = useState<ParkedIdea[]>(loadParkingLot);
  const [ideaDraft, setIdeaDraft] = useState('');
  const [showParked, setShowParked] = useState(false);

  // Yesterday checklist — derived from today's completed categories as a calm signal
  const yesterday = {
    grammar: tasks.some((task) => task.category === 'Grammar' && task.completed),
    vocab: tasks.some((task) => task.category === 'Learn' && task.completed) || masteredVocab > 0,
    speaking: tasks.some((task) => task.category === 'Practice' && task.completed) || stats.speakingMinutes >= 10,
  };

  const focusCopy =
    nextTask?.category === 'Practice'
      ? t('coach.focusDefault')
      : nextTask?.title || t('coach.focusDefault');

  const parkIdea = () => {
    if (!ideaDraft.trim()) return;
    setIdeas(addParkedIdea(ideaDraft));
    setIdeaDraft('');
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* AI Daily Coach */}
      <section className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text)]">
          {t(greetingKey(), { name: userName })}
        </h2>

        <div className="glass-panel rounded-2xl border border-[var(--border)] p-5 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              {t('coach.yesterday')}
            </p>
            <ul className="space-y-1.5 text-sm">
              {(
                [
                  ['yesterday.grammar', yesterday.grammar],
                  ['yesterday.vocab', yesterday.vocab],
                  ['yesterday.speaking', yesterday.speaking],
                ] as const
              ).map(([key, ok]) => (
                <li key={key} className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <span className={ok ? 'text-emerald-500' : 'text-[var(--text-muted)]'}>
                    {ok ? '✓' : '✗'}
                  </span>
                  <span className={ok ? '' : 'text-[var(--text-muted)]'}>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[var(--border)] pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-500 mb-1">
              {t('coach.todayFocus')}
            </p>
            <p className="text-lg font-semibold text-[var(--text)] leading-snug">{focusCopy}</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">{t('mission.ignore')}</p>
          </div>
        </div>
      </section>

      {/* Compact vitals — only 4 allowed */}
      <section className="grid grid-cols-2 gap-3">
        <Vital
          label={t('stats.readiness')}
          value={`${readiness.total}%`}
          icon={<Gauge className="w-4 h-4 text-emerald-500" />}
        />
        <Vital
          label={t('mission.label')}
          value={t('mission.tasks', { done: completedCount, total: tasks.length })}
          icon={<Check className="w-4 h-4 text-emerald-500" />}
        />
        <Vital
          label={t('stats.level')}
          value={stats.currentLevel}
          icon={<span className="text-[10px] font-black text-blue-500">CEFR</span>}
        />
        <Vital
          label={t('stats.streak')}
          value={t('stats.streakDays', { n: stats.streakDays })}
          icon={<Flame className="w-4 h-4 text-amber-500 fill-amber-500" />}
        />
      </section>

      {/* Today's Mission — dominates */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[var(--text)]">{t('mission.label')}</h3>
            <p className="text-sm text-[var(--text-muted)]">
              {t('mission.tasks', { done: completedCount, total: tasks.length })}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartFocus}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold min-h-[44px]"
          >
            <Timer className="w-4 h-4" />
            <span className="hidden sm:inline">{t('focus.start')}</span>
            <span className="sm:hidden">25 min</span>
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--text-muted)]">
            {t('mission.empty')}
          </div>
        ) : completedCount === tasks.length ? (
          <div className="glass-panel rounded-2xl border border-emerald-500/30 p-6 text-center">
            <p className="text-sm font-semibold text-emerald-500">{t('mission.complete')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const isNext = nextTask?.id === task.id;
              return (
                <div
                  key={task.id}
                  className={`rounded-2xl border p-4 flex items-start gap-3 min-h-[64px] transition-all ${
                    task.completed
                      ? 'opacity-50 border-[var(--border)]'
                      : isNext
                        ? 'border-emerald-500/40 bg-emerald-500/5'
                        : 'border-[var(--border)] glass-card'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 shrink-0 text-[var(--text-muted)] hover:text-emerald-500"
                    aria-label={task.completed ? t('mission.done') : t('mission.start')}
                  >
                    {task.completed ? (
                      <Check className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    {isNext && !task.completed && (
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 mb-1">
                        {t('mission.doThis')}
                      </p>
                    )}
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        task.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'
                      }`}
                    >
                      {task.title}
                    </p>
                    {!task.completed && isNext && (
                      <p className="text-xs text-[var(--text-muted)] mt-1">{task.detail}</p>
                    )}
                  </div>

                  {!task.completed && (
                    <button
                      type="button"
                      onClick={() => onNavigate(toolSection(task.targetTab), task.targetTab as ToolId)}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-[var(--surface-muted)] hover:bg-emerald-600 hover:text-white text-[var(--text)] min-h-[40px]"
                    >
                      {t('mission.start')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* A1 vocab clarity + reflection + roadmap — secondary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="glass-panel rounded-2xl border border-[var(--border)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {t('stats.vocabA1')}
          </p>
          <p className="text-2xl font-black text-[var(--text)] mt-1">
            {t('stats.vocabOf', { n: masteredVocab || stats.vocabLearned, total: A1_VOCAB_TARGET })}
          </p>
        </div>

        <div className="glass-panel rounded-2xl border border-[var(--border)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
            {t('reflection.title')}
          </p>
          <p className="text-sm font-semibold text-[var(--text)] mt-1 leading-snug">
            {t('reflection.prompt')}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-2">{t('reflection.hint')}</p>
        </div>
      </section>

      <section className="glass-panel rounded-2xl border border-[var(--border)] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[var(--text)]">{t('roadmap.title')}</h3>
          <p className="text-xs text-[var(--text-muted)]">{t('roadmap.subtitle')}</p>
        </div>
        <div className="space-y-2.5">
          {roadmap.map(({ level, fill }) => (
            <div key={level} className="flex items-center gap-3">
              <span className="w-8 text-xs font-bold text-[var(--text-secondary)]">{level}</span>
              <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${fill}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Idea Parking Lot */}
      <section className="glass-panel rounded-2xl border border-[var(--border)] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-[var(--text-muted)]" />
            <h3 className="text-sm font-bold text-[var(--text)]">{t('parking.title')}</h3>
          </div>
          {ideas.length > 0 && (
            <button
              type="button"
              onClick={() => setShowParked((v) => !v)}
              className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              {t('parking.review')} ({ideas.length})
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={ideaDraft}
            onChange={(e) => setIdeaDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && parkIdea()}
            placeholder={t('parking.placeholder')}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text)] min-h-[44px] focus:outline-none focus:border-emerald-500/50"
          />
          <button
            type="button"
            onClick={parkIdea}
            className="px-4 rounded-xl text-xs font-bold bg-[var(--surface-muted)] text-[var(--text)] min-h-[44px] hover:bg-emerald-600 hover:text-white"
          >
            {t('parking.add')}
          </button>
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">{t('parking.hint')}</p>

        {showParked && (
          <ul className="space-y-2 pt-2 border-t border-[var(--border)]">
            {ideas.length === 0 ? (
              <li className="text-xs text-[var(--text-muted)]">{t('parking.empty')}</li>
            ) : (
              ideas.map((idea) => (
                <li
                  key={idea.id}
                  className="flex items-center justify-between gap-2 text-sm text-[var(--text-secondary)]"
                >
                  <span>{idea.text}</span>
                  <button
                    type="button"
                    onClick={() => setIdeas(removeParkedIdea(idea.id))}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Remove"
                  >
                    <XIcon className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </section>
    </div>
  );
};

function Vital({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="glass-panel rounded-2xl border border-[var(--border)] p-4 flex items-start gap-3">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-[11px] font-medium text-[var(--text-muted)]">{label}</p>
        <p className="text-base font-bold text-[var(--text)] leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}

/** Map legacy tool targets to primary sections */
function toolSection(tool: string): NavSection {
  if (tool === 'speaking' || tool === 'mission') return 'speak';
  if (tool === 'career') return 'career';
  if (tool === 'analytics') return 'progress';
  return 'learn';
}
