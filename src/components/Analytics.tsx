import React, { useEffect, useState } from 'react';
import type { UserStats } from '../types';
import { fetchAnalyticsFromApi, type AnalyticsPayload } from '../services/apiService';
import { BarChart3, TrendingUp, Award, Clock, BookOpen } from 'lucide-react';

interface AnalyticsProps {
  stats: UserStats;
}

export const Analytics: React.FC<AnalyticsProps> = ({ stats }) => {
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    void fetchAnalyticsFromApi(stats).then(setData);
  }, [stats]);

  const weeklyData = data?.weeklyData || [];
  const retentionRate = data?.retentionRate ?? 86.5;
  const consistencyIndex = data?.consistencyIndex ?? 94;
  const weeklyHours = data?.weeklyHours ?? stats.weeklyHours;
  const readiness = data?.interviewReadiness ?? stats.interviewReadiness;

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <BarChart3 className="w-4 h-4" />
            <span>MODULE 10: PROGRESS ANALYTICS</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">Weekly Report & Readiness Metrics</h2>
          <p className="text-xs text-slate-400">
            Metrics computed from your live Neon/SQLite stats via `/api/analytics`.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-400 text-xs font-bold">
          <TrendingUp className="w-4 h-4" />
          <span>Consistency Index: {consistencyIndex}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>Learning Hours This Week</span>
          </div>
          <div className="text-3xl font-black text-white">{weeklyHours} Hours</div>
          <p className="text-[11px] text-emerald-400">Synced from user stats</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Vocabulary Retention Rate</span>
          </div>
          <div className="text-3xl font-black text-emerald-400">{retentionRate}%</div>
          <p className="text-[11px] text-slate-400">Derived from grammar accuracy</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <Award className="w-4 h-4 text-indigo-400" />
            <span>Overall Germany Readiness</span>
          </div>
          <div className="text-3xl font-black text-indigo-400">{readiness}%</div>
          <p className="text-[11px] text-slate-400">Level {data?.currentLevel || stats.currentLevel}</p>
        </div>
      </div>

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
                    style={{ height: `${Math.min(100, heightPercent)}%` }}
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
