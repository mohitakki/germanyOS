import React, { useEffect, useState } from 'react';
import type { UserStats } from '../types';
import { fetchAnalyticsFromApi, type AnalyticsPayload } from '../services/apiService';
import { Clock, BookOpen, Award } from 'lucide-react';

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
  const weeklyHours = data?.weeklyHours ?? stats.weeklyHours;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="glass-panel p-4 rounded-2xl border border-[var(--border)] space-y-1">
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>Hours this week</span>
          </div>
          <div className="text-2xl font-black text-[var(--text)]">{weeklyHours}</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-[var(--border)] space-y-1">
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Retention</span>
          </div>
          <div className="text-2xl font-black text-emerald-500">{retentionRate}%</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-[var(--border)] space-y-1">
          <div className="flex items-center gap-2 text-[var(--text-muted)]">
            <Award className="w-4 h-4 text-indigo-400" />
            <span>Streak</span>
          </div>
          <div className="text-2xl font-black text-indigo-400">{stats.streakDays}d</div>
        </div>
      </div>

      {weeklyData.length > 0 && (
        <div className="glass-panel p-5 rounded-2xl border border-[var(--border)] space-y-3">
          <h3 className="text-sm font-bold text-[var(--text)]">This week</h3>
          <div className="h-36 flex items-end justify-between gap-3 pt-4">
            {weeklyData.map((d) => {
              const heightPercent = Math.round((d.hours / 3.0) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-md bg-[var(--surface-muted)] h-28 flex items-end overflow-hidden"
                  >
                    <div
                      className="w-full bg-emerald-500 rounded-t-md"
                      style={{ height: `${Math.min(100, heightPercent)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-[var(--text-muted)]">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
