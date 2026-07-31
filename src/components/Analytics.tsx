import React from 'react';
import type { UserStats } from '../types';
import { BarChart3, TrendingUp, Award, Clock, BookOpen } from 'lucide-react';

interface AnalyticsProps {
  stats: UserStats;
}

export const Analytics: React.FC<AnalyticsProps> = ({ stats }) => {
  const weeklyData = [
    { day: 'Mon', hours: 2.1, vocab: 15 },
    { day: 'Tue', hours: 1.8, vocab: 15 },
    { day: 'Wed', hours: 2.5, vocab: 20 },
    { day: 'Thu', hours: 1.9, vocab: 15 },
    { day: 'Fri', hours: 2.2, vocab: 15 },
    { day: 'Sat', hours: 1.0, vocab: 10 },
    { day: 'Sun', hours: 1.0, vocab: 10 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <BarChart3 className="w-4 h-4" />
            <span>MODULE 10: PROGRESS ANALYTICS</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Weekly Report & Readiness Metrics</h2>
          <p className="text-xs text-slate-400">Track German retention, speaking time, and overall interview readiness score.</p>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-400 text-xs font-bold">
          <TrendingUp className="w-4 h-4" />
          <span>Consistency Index: 94%</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>Learning Hours This Week</span>
          </div>
          <div className="text-3xl font-black text-white">{stats.weeklyHours} Hours</div>
          <p className="text-[11px] text-emerald-400">+2.5 hrs vs last week</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Vocabulary Retention Rate</span>
          </div>
          <div className="text-3xl font-black text-emerald-400">86.5%</div>
          <p className="text-[11px] text-slate-400">Exceeds 85% target threshold</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <Award className="w-4 h-4 text-indigo-400" />
            <span>Overall Germany Readiness</span>
          </div>
          <div className="text-3xl font-black text-indigo-400">{stats.interviewReadiness}%</div>
          <p className="text-[11px] text-slate-400">Calculated across B1 German & Tech Prep</p>
        </div>
      </div>

      {/* Bar Chart Representation */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Daily Learning Consistency (Hours / Day)</h3>
        <div className="h-48 flex items-end justify-between gap-4 pt-6 pb-2 border-b border-slate-800">
          {weeklyData.map((d) => {
            const heightPercent = Math.round((d.hours / 3.0) * 100);
            return (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400">{d.hours}h</span>
                <div className="w-full bg-slate-900 rounded-t-lg h-36 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-emerald-500 rounded-t-lg transition-all duration-500 hover:bg-emerald-400"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-300">{d.day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
