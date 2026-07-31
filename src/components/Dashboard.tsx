import React, { useEffect, useState } from 'react';
import type { UserStats, MissionTask, NavTab } from '../types';
import { fetchDashboardQuote } from '../services/apiService';
import { 
  Flame, 
  BookMarked, 
  Mic, 
  Briefcase, 
  CheckCircle2, 
  Circle, 
  ArrowRight, 
  Quote, 
  Sparkles,
  Zap,
  Target
} from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
  tasks: MissionTask[];
  onToggleTask: (id: string) => void;
  setActiveTab: (tab: NavTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, tasks, onToggleTask, setActiveTab }) => {
  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercent = Math.round((completedCount / (tasks.length || 1)) * 100);

  const [dailyQuote, setDailyQuote] = useState({
    german: "Der langsamste Mensch, der sein Ziel nicht aus den Augen verliert, geht noch immer geschwinder als Ihr, der ohne Ziel umherirrt.",
    author: "Gotthold Ephraim Lessing",
    english: "The slowest person who does not lose sight of their goal still moves faster than one who wanders aimlessly without a goal."
  });

  useEffect(() => {
    void fetchDashboardQuote().then(setDailyQuote);
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Welcome & Mission Banner */}
      <div className="glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SINGLE MISSION FOCUS</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Become Job-Ready for Germany</h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Execution system combining German practice, technical interview preparation, and daily focus.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-slate-950/80 border border-slate-800 p-3.5 md:p-4 rounded-xl shrink-0">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-400">Daily Mission Progress</div>
              <div className="text-lg md:text-xl font-black text-emerald-400">{progressPercent}%</div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-slate-800 flex items-center justify-center relative">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500 transition-all duration-700"
                  strokeDasharray={`${progressPercent}, 100`}
                  strokeWidth="4"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row (iPad 2x2 grid, Desktop 4x1) */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-4">
        {/* Streak */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <Flame className="w-5 h-5 fill-amber-500" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Streak</div>
            <div className="text-base md:text-lg font-bold text-white">{stats.streakDays} Days</div>
          </div>
        </div>

        {/* Vocabulary */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <BookMarked className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Vocabulary</div>
            <div className="text-base md:text-lg font-bold text-white">{stats.vocabLearned} / {stats.vocabTarget}</div>
          </div>
        </div>

        {/* Speaking */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Speaking</div>
            <div className="text-base md:text-lg font-bold text-white">{stats.speakingMinutes} min</div>
          </div>
        </div>

        {/* Interview Readiness */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400">Interview Ready</div>
            <div className="text-base md:text-lg font-bold text-white">{stats.interviewReadiness}%</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Mission Execution + Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's Mission Tasks */}
        <div className="lg:col-span-2 glass-panel p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-base text-white">Today's Essential Mission</h3>
            </div>
            <button 
              onClick={() => setActiveTab('mission')}
              className="text-xs text-emerald-400 hover:underline flex items-center space-x-1 min-h-[44px] px-2"
            >
              <span>Manage Tasks</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {tasks.map((task) => (
              <div 
                key={task.id}
                className={`p-3.5 md:p-4 rounded-xl border transition-all flex items-center justify-between min-h-[56px] ${
                  task.completed 
                    ? 'bg-slate-950/40 border-slate-900 opacity-60' 
                    : 'glass-card border-slate-800/80 hover:border-emerald-500/40'
                }`}
              >
                <div className="flex items-center space-x-3.5 cursor-pointer flex-1" onClick={() => onToggleTask(task.id)}>
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-600 hover:text-emerald-400 shrink-0" />
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        task.category === 'Learn' ? 'bg-emerald-950 text-emerald-400' :
                        task.category === 'Practice' ? 'bg-blue-950 text-blue-400' :
                        task.category === 'Grammar' ? 'bg-purple-950 text-purple-400' :
                        task.category === 'Coding' ? 'bg-amber-950 text-amber-400' :
                        'bg-indigo-950 text-indigo-400'
                      }`}>
                        {task.category}
                      </span>
                      <h4 className={`text-xs md:text-sm font-semibold ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {task.title}
                      </h4>
                    </div>
                    <p className="text-[11px] md:text-xs text-slate-400 mt-0.5">{task.detail}</p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab(task.targetTab)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 text-xs font-semibold transition-colors shrink-0 ml-3 min-h-[44px] flex items-center justify-center"
                >
                  Start
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Quote & Quick Essentialist Philosophy */}
        <div className="space-y-6">
          {/* Daily Quote Card */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold">
              <Quote className="w-4 h-4" />
              <span>Tageszitat (Daily Quote)</span>
            </div>
            <p className="text-xs md:text-sm font-medium text-slate-200 leading-relaxed italic">
              "{dailyQuote.german}"
            </p>
            <p className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-2 leading-relaxed">
              "{dailyQuote.english}"
            </p>
            <div className="text-[10px] font-semibold text-emerald-400 text-right">
              — {dailyQuote.author}
            </div>
          </div>

          {/* Essentialist Filter Reminder */}
          <div className="glass-panel p-5 rounded-2xl border border-emerald-950 bg-emerald-950/10 space-y-3">
            <h4 className="text-xs font-bold text-emerald-400 flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span>The Essentialist Filter</span>
            </h4>
            <p className="text-[11px] md:text-xs text-slate-300 leading-relaxed">
              Every day ask one question: <br />
              <strong className="text-white">"Does this activity help me earn for Germany or prepare for Germany?"</strong>
            </p>
            <div className="text-[10px] text-slate-400 border-t border-slate-800 pt-2">
              ✓ 15 words learned &nbsp;•&nbsp; ✓ 10m spoken &nbsp;•&nbsp; ✓ 1 CV sent
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
