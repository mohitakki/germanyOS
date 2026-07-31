import React from 'react';
import type { UserStats } from '../types';
import { Flame, Target, Zap } from 'lucide-react';

interface NavbarProps {
  stats: UserStats;
  completedTasksCount: number;
  totalTasksCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ stats, completedTasksCount, totalTasksCount }) => {
  const missionPercent = Math.round((completedTasksCount / (totalTasksCount || 1)) * 100);

  return (
    <header className="h-16 border-b border-slate-800 glass-panel sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Brand Title */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl germany-gradient p-0.5 flex items-center justify-center shadow-lg shadow-emerald-900/30">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <span className="font-black text-sm tracking-tighter text-emerald-400">DE</span>
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-bold text-base tracking-tight text-white">Germany OS</h1>
            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 text-emerald-400">
              Essentialist MVP
            </span>
          </div>
          <p className="text-xs text-slate-400">Target: Software Engineer in Germany</p>
        </div>
      </div>

      {/* Center Mission Status */}
      <div className="hidden md:flex items-center space-x-4 bg-slate-900/80 border border-slate-800 rounded-full px-4 py-1.5">
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-slate-300">Today's Mission:</span>
        </div>
        <div className="w-32 bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-500 h-full transition-all duration-500"
            style={{ width: `${missionPercent}%` }}
          />
        </div>
        <span className="text-xs font-bold text-emerald-400">
          {completedTasksCount}/{totalTasksCount} Done ({missionPercent}%)
        </span>
      </div>

      {/* Right Stats & Badges */}
      <div className="flex items-center space-x-4">
        {/* Streak Counter */}
        <div className="flex items-center space-x-1.5 bg-amber-950/40 border border-amber-500/30 px-3 py-1 rounded-lg text-amber-400 text-xs font-bold shadow-sm">
          <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
          <span>{stats.streakDays} Day Streak</span>
        </div>

        {/* Current German Level */}
        <div className="flex items-center space-x-1.5 bg-blue-950/40 border border-blue-500/30 px-3 py-1 rounded-lg text-blue-400 text-xs font-bold">
          <Target className="w-4 h-4" />
          <span>Level {stats.currentLevel}</span>
        </div>

        {/* German Flag Badge */}
        <div className="hidden sm:flex items-center space-x-1 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
          <div className="w-5 h-3.5 rounded-[2px] overflow-hidden flex flex-col border border-white/10">
            <div className="h-1/3 bg-black" />
            <div className="h-1/3 bg-red-600" />
            <div className="h-1/3 bg-amber-400" />
          </div>
          <span className="text-[11px] font-semibold text-slate-300">DE</span>
        </div>
      </div>
    </header>
  );
};
