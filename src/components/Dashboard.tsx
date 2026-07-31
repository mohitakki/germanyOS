import React, { useState } from 'react';
import type { MissionTask, NavSection, ToolId, UserStats, VocabWord } from '../types';
import { useLocale } from '../context/LocaleContext';
import { A1_VOCAB_TARGET, cefrRoadmap, computeGermanyReadiness, greetingKey } from '../lib/readiness';
import { loadJdReadinessExtras } from '../lib/jdReadiness';
import {
  addParkedIdea,
  loadParkingLot,
  removeParkedIdea,
  type ParkedIdea,
} from '../services/parkingLotService';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Flame,
  Inbox,
  Sparkles,
  Target,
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
  const readiness = computeGermanyReadiness(stats, tasks, vocabList, loadJdReadinessExtras());
  const roadmap = cefrRoadmap(stats.currentLevel);
  const completedCount = tasks.filter((task) => task.completed).length;
  const nextTask = tasks.find((task) => !task.completed);
  const masteredVocab = vocabList.filter((v) => v.mastered).length;

  const [ideas, setIdeas] = useState<ParkedIdea[]>(loadParkingLot);
  const [ideaDraft, setIdeaDraft] = useState('');
  const [showParked, setShowParked] = useState(false);

  const yesterday = {
    grammar: tasks.some((task) => task.category === 'Grammar' && task.completed),
    vocab: tasks.some((task) => task.category === 'Learn' && task.completed) || masteredVocab > 0,
    speaking:
      tasks.some((task) => task.category === 'Practice' && task.completed) ||
      stats.speakingMinutes >= 10,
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
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Hero: greeting + coach + focus — one composition */}
      <section className="glass-panel p-4 md:p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-56 h-56 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('coach.todayFocus')}</span>
            </div>

            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              {t(greetingKey(), { name: userName })}
            </h2>

            <p className="text-sm md:text-base font-semibold text-slate-100 leading-snug max-w-xl">
              {focusCopy}
            </p>
            <p className="text-xs text-slate-400">{t('mission.ignore')}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {t('coach.yesterday')}
              </span>
              {(
                [
                  ['yesterday.grammar', yesterday.grammar],
                  ['yesterday.vocab', yesterday.vocab],
                  ['yesterday.speaking', yesterday.speaking],
                ] as const
              ).map(([key, ok]) => (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border ${
                    ok
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-slate-800 bg-slate-950/60 text-slate-500'
                  }`}
                >
                  {ok ? '✓' : '✗'} {t(key)}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-row lg:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={onStartFocus}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold min-h-[44px] shadow-lg shadow-emerald-900/30"
            >
              <Timer className="w-4 h-4" />
              {t('focus.start')}
            </button>

            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
              <MiniStat label={t('stats.readiness')} value={`${readiness.total}%`} />
              <MiniStat label={t('stats.level')} value={stats.currentLevel} />
              <MiniStat
                label={t('stats.streak')}
                value={`${stats.streakDays}d`}
                icon={<Flame className="w-3 h-3 text-amber-400 fill-amber-400" />}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission dominates — full width */}
      <section className="glass-panel p-4 md:p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-white">{t('mission.label')}</h3>
            <span className="text-xs font-bold text-emerald-400">
              {t('mission.tasks', { done: completedCount, total: tasks.length })}
            </span>
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
            {t('mission.empty')}
          </div>
        ) : completedCount === tasks.length ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-center">
            <p className="text-sm font-semibold text-emerald-400">{t('mission.complete')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const isNext = nextTask?.id === task.id;
              return (
                <div
                  key={task.id}
                  className={`p-3 md:p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 min-h-[52px] ${
                    task.completed
                      ? 'bg-slate-950/40 border-slate-900 opacity-55'
                      : isNext
                        ? 'bg-emerald-500/5 border-emerald-500/40'
                        : 'glass-card border-slate-800/80 hover:border-emerald-500/30'
                  }`}
                >
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                    onClick={() => onToggleTask(task.id)}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-600 hover:text-emerald-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isNext && !task.completed && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                            {t('mission.doThis')}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${categoryClass(task.category)}`}
                        >
                          {task.category}
                        </span>
                        <h4
                          className={`text-xs md:text-sm font-semibold truncate ${
                            task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                          }`}
                        >
                          {task.title}
                        </h4>
                      </div>
                      {isNext && !task.completed && (
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{task.detail}</p>
                      )}
                    </div>
                  </div>

                  {!task.completed && (
                    <button
                      type="button"
                      onClick={() => onNavigate(toolSection(task.targetTab), task.targetTab as ToolId)}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 text-xs font-semibold transition-colors shrink-0 min-h-[40px] flex items-center gap-1"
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

      {/* Secondary row — dense, no duplicate mission metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {t('stats.vocabA1')}
          </p>
          <p className="text-xl font-black text-white mt-1 tabular-nums">
            {masteredVocab || stats.vocabLearned}
            <span className="text-slate-500 font-bold text-sm"> / {A1_VOCAB_TARGET}</span>
          </p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 md:col-span-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
            {t('reflection.title')}
          </p>
          <p className="text-sm font-semibold text-slate-100 mt-1">{t('reflection.prompt')}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2.5">
          <h3 className="text-xs font-bold text-white">{t('roadmap.title')}</h3>
          {roadmap.map(({ level, fill }) => (
            <div key={level} className="flex items-center gap-2.5">
              <span className="w-7 text-[11px] font-bold text-slate-400">{level}</span>
              <div className="flex-1 h-2 rounded-full overflow-hidden bg-slate-900">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${fill}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Inbox className="w-3.5 h-3.5 text-slate-500" />
              <h3 className="text-xs font-bold text-white">{t('parking.title')}</h3>
            </div>
            {ideas.length > 0 && (
              <button
                type="button"
                onClick={() => setShowParked((v) => !v)}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-200"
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
              className="flex-1 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 px-3 py-2 text-xs min-h-[40px] focus:outline-none focus:border-emerald-500/50"
            />
            <button
              type="button"
              onClick={parkIdea}
              className="px-3 rounded-xl text-xs font-bold bg-slate-800 text-slate-200 min-h-[40px] hover:bg-emerald-600 hover:text-white"
            >
              {t('parking.add')}
            </button>
          </div>

          {showParked && (
            <ul className="space-y-1.5 pt-1 border-t border-slate-800/80 max-h-28 overflow-y-auto">
              {ideas.length === 0 ? (
                <li className="text-[11px] text-slate-500">{t('parking.empty')}</li>
              ) : (
                ideas.map((idea) => (
                  <li
                    key={idea.id}
                    className="flex items-center justify-between gap-2 text-xs text-slate-300"
                  >
                    <span className="truncate">{idea.text}</span>
                    <button
                      type="button"
                      onClick={() => setIdeas(removeParkedIdea(idea.id))}
                      className="p-1 text-slate-500 hover:text-white"
                      aria-label="Remove"
                    >
                      <XIcon className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};

function MiniStat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 min-w-[72px]">
      <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
        {icon}
        {label}
      </div>
      <div className="text-sm font-black text-emerald-400 tabular-nums">{value}</div>
    </div>
  );
}

function categoryClass(category: MissionTask['category']): string {
  switch (category) {
    case 'Learn':
      return 'bg-emerald-950 text-emerald-400';
    case 'Practice':
      return 'bg-blue-950 text-blue-400';
    case 'Grammar':
      return 'bg-purple-950 text-purple-400';
    case 'Coding':
      return 'bg-amber-950 text-amber-400';
    default:
      return 'bg-indigo-950 text-indigo-400';
  }
}

function toolSection(tool: string): NavSection {
  if (tool === 'speaking' || tool === 'mission') return 'speak';
  if (tool === 'career') return 'career';
  if (tool === 'analytics') return 'progress';
  return 'learn';
}
