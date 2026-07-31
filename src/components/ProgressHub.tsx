import React from 'react';
import type { MissionTask, UserStats, VocabWord } from '../types';
import { useLocale } from '../context/LocaleContext';
import { cefrRoadmap, computeGermanyReadiness } from '../lib/readiness';
import { loadJdReadinessExtras } from '../lib/jdReadiness';
import { Analytics } from './Analytics';

interface ProgressHubProps {
  stats: UserStats;
  tasks: MissionTask[];
  vocabList: VocabWord[];
}

export const ProgressHub: React.FC<ProgressHubProps> = ({ stats, tasks, vocabList }) => {
  const { t } = useLocale();
  const readiness = computeGermanyReadiness(stats, tasks, vocabList, loadJdReadinessExtras());
  const roadmap = cefrRoadmap(stats.currentLevel);

  const factors = [
    { label: 'German Level', value: readiness.germanLevel },
    { label: 'Interview Prep', value: readiness.interview },
    { label: 'Resume', value: readiness.resume },
    { label: 'JD Match', value: readiness.jdMatch },
    { label: 'Projects', value: readiness.projects },
    { label: 'LinkedIn', value: readiness.linkedin },
    { label: 'Applications', value: readiness.applications },
    { label: 'Speaking', value: readiness.speaking },
    { label: 'Coding', value: readiness.coding },
    { label: 'Consistency', value: readiness.consistency },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-xl font-bold text-[var(--text)]">{t('progress.title')}</h2>
        <p className="text-sm text-[var(--text-muted)]">{t('progress.subtitle')}</p>
      </header>

      <div className="glass-panel rounded-2xl border border-[var(--border)] p-6 text-center space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('stats.readiness')}
        </p>
        <p className="text-5xl font-black text-emerald-500 tabular-nums">{readiness.total}%</p>
      </div>

      <div className="glass-panel rounded-2xl border border-[var(--border)] p-5 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">{t('roadmap.title')}</h3>
        {roadmap.map(({ level, fill }) => (
          <div key={level} className="flex items-center gap-3">
            <span className="w-8 text-xs font-bold text-[var(--text-secondary)]">{level}</span>
            <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${fill}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-2xl border border-[var(--border)] p-5 space-y-3">
        <h3 className="text-sm font-bold text-[var(--text)]">Score factors</h3>
        <div className="grid grid-cols-2 gap-2">
          {factors.map((f) => (
            <div key={f.label} className="rounded-xl border border-[var(--border)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">{f.label}</p>
              <p className="text-sm font-bold text-[var(--text)]">{Math.round(f.value)}</p>
            </div>
          ))}
        </div>
      </div>

      <Analytics stats={stats} />
    </div>
  );
};
