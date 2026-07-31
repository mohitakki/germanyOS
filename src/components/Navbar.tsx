import React from 'react';
import type { UserStats } from '../types';
import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useLocale } from '../context/LocaleContext';

interface NavbarProps {
  stats: UserStats;
  completedTasksCount: number;
  totalTasksCount: number;
  readiness: number;
  onToggleMobileMenu?: () => void;
  onToggleGermanMode: () => void;
  germanMode: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  completedTasksCount,
  totalTasksCount,
  readiness,
  onToggleMobileMenu,
  onToggleGermanMode,
  germanMode,
}) => {
  const { t } = useLocale();

  return (
    <header className="h-16 border-b border-[var(--border)] glass-panel sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center space-x-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="p-2 text-[var(--text-secondary)] rounded-xl lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center border border-[var(--border)]"
            aria-label={t('nav.menu')}
          >
            <Menu className="w-5 h-5 text-emerald-500" />
          </button>
        )}

        <div className="w-9 h-9 rounded-xl germany-gradient p-0.5 flex items-center justify-center shrink-0">
          <div
            className="w-full h-full rounded-[10px] flex items-center justify-center"
            style={{ background: 'var(--brand-inner)' }}
          >
            <span className="font-black text-sm tracking-tighter text-emerald-500">DE</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-base tracking-tight text-[var(--text)] truncate">Germany OS</h1>
            <span
              className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border border-emerald-500/30 text-emerald-500 hidden sm:inline-block"
              style={{ background: 'var(--accent-soft)' }}
            >
              {t('brand.badge')}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-muted)] hidden sm:block truncate">{t('brand.subtitle')}</p>
        </div>
      </div>

      <div
        className="hidden md:flex items-center gap-3 border border-[var(--border)] rounded-full px-4 py-1.5"
        style={{ background: 'var(--surface-muted)' }}
      >
        <span className="text-xs font-medium text-[var(--text-secondary)]">{t('mission.label')}</span>
        <span className="text-xs font-bold text-emerald-500">
          {t('mission.tasks', { done: completedTasksCount, total: totalTasksCount })}
        </span>
        <span className="text-[var(--border-strong)]">·</span>
        <span className="text-xs font-bold text-[var(--text)]">
          {t('stats.readiness')} {readiness}%
        </span>
        <span className="text-[var(--border-strong)]">·</span>
        <span className="text-xs font-semibold text-blue-500">{stats.currentLevel}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <ThemeToggle />

        <button
          type="button"
          onClick={onToggleGermanMode}
          aria-label={t('germanMode.aria')}
          aria-pressed={germanMode}
          title={t('germanMode.aria')}
          className={`flex items-center gap-1.5 border px-2.5 py-1 rounded-lg text-xs font-bold min-h-[36px] transition-all ${
            germanMode
              ? 'border-emerald-500/50 text-emerald-500'
              : 'border-[var(--border)] text-[var(--text-secondary)]'
          }`}
          style={{ background: germanMode ? 'var(--accent-soft)' : 'var(--surface-muted)' }}
        >
          <div className="w-5 h-3.5 rounded-[2px] overflow-hidden flex flex-col border border-black/10">
            <div className="h-1/3 bg-black" />
            <div className="h-1/3 bg-red-600" />
            <div className="h-1/3 bg-amber-400" />
          </div>
          <span>{germanMode ? 'DE' : 'EN'}</span>
        </button>
      </div>
    </header>
  );
};
