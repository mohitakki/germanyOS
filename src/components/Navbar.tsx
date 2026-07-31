import React from 'react';
import type { UserStats } from '../types';
import { Flame, Target, Zap, Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  stats: UserStats;
  completedTasksCount: number;
  totalTasksCount: number;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  stats,
  completedTasksCount,
  totalTasksCount,
  onToggleMobileMenu,
}) => {
  const missionPercent = Math.round((completedTasksCount / (totalTasksCount || 1)) * 100);

  return (
    <header className="h-16 border-b border-[var(--border)] glass-panel sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center space-x-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text)] rounded-xl active:bg-[var(--surface-muted)] lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center border border-[var(--border)]"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5 text-emerald-500" />
          </button>
        )}

        <div className="w-9 h-9 rounded-xl germany-gradient p-0.5 flex items-center justify-center shadow-lg shadow-emerald-900/20 shrink-0">
          <div className="w-full h-full rounded-[10px] flex items-center justify-center" style={{ background: 'var(--brand-inner)' }}>
            <span className="font-black text-sm tracking-tighter text-emerald-500">DE</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <h1 className="font-bold text-base tracking-tight text-[var(--text)] truncate">Germany OS</h1>
            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border border-emerald-500/30 text-emerald-500 hidden sm:inline-block" style={{ background: 'var(--accent-soft)' }}>
              A1 Essentialist
            </span>
          </div>
          <p className="text-[11px] md:text-xs text-[var(--text-muted)] hidden sm:block truncate">Target: Software Engineer in Germany</p>
        </div>
      </div>

      <div className="hidden md:flex items-center space-x-3 border border-[var(--border)] rounded-full px-3 lg:px-4 py-1.5" style={{ background: 'var(--surface-muted)' }}>
        <div className="flex items-center space-x-1.5">
          <Zap className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-[var(--text-secondary)] hidden lg:inline">Today's Mission:</span>
        </div>
        <div className="w-24 lg:w-32 h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="bg-emerald-500 h-full transition-all duration-500"
            style={{ width: `${missionPercent}%` }}
          />
        </div>
        <span className="text-xs font-bold text-emerald-500">
          {completedTasksCount}/{totalTasksCount} ({missionPercent}%)
        </span>
      </div>

      <div className="flex items-center space-x-2 md:space-x-3 shrink-0">
        <ThemeToggle />

        <div className="flex items-center space-x-1.5 border border-amber-500/30 px-2.5 md:px-3 py-1 rounded-lg text-amber-500 text-xs font-bold shadow-sm min-h-[36px]" style={{ background: 'var(--accent-soft)' }}>
          <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
          <span>{stats.streakDays}d</span>
        </div>

        <div className="flex items-center space-x-1.5 border border-blue-500/30 px-2.5 md:px-3 py-1 rounded-lg text-blue-500 text-xs font-bold min-h-[36px]" style={{ background: 'var(--accent-soft)' }}>
          <Target className="w-4 h-4" />
          <span>{stats.currentLevel}</span>
        </div>

        <div className="hidden lg:flex items-center space-x-1 border border-[var(--border)] px-2.5 py-1 rounded-lg" style={{ background: 'var(--surface-muted)' }}>
          <div className="w-5 h-3.5 rounded-[2px] overflow-hidden flex flex-col border border-black/10">
            <div className="h-1/3 bg-black" />
            <div className="h-1/3 bg-red-600" />
            <div className="h-1/3 bg-amber-400" />
          </div>
          <span className="text-[11px] font-semibold text-[var(--text-secondary)]">DE</span>
        </div>
      </div>
    </header>
  );
};
