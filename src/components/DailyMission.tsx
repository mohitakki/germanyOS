import React from 'react';
import type { MissionTask, NavTab } from '../types';
import { CheckSquare, CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface DailyMissionProps {
  tasks: MissionTask[];
  onToggleTask: (id: string) => void;
  setActiveTab: (tab: NavTab) => void;
}

export const DailyMission: React.FC<DailyMissionProps> = ({ tasks, onToggleTask, setActiveTab }) => {
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-400">
            <CheckSquare className="w-4 h-4" />
            <span>MODULE 9: DAILY MISSION ENGINE</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">5 Core Daily Execution Tasks</h2>
          <p className="text-xs text-slate-400">Every morning AI generates exactly 5 high-priority actions for Germany readiness.</p>
        </div>

        <div className="text-right">
          <div className="text-xs font-bold text-emerald-400">{completedCount} of {tasks.length} Completed</div>
          <div className="text-[10px] text-slate-500">Essentialist Daily Cap: 5 Tasks</div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {tasks.map((task, idx) => (
          <div
            key={task.id}
            className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
              task.completed
                ? 'bg-slate-950/40 border-slate-900 opacity-60'
                : 'glass-panel border-slate-800 hover:border-emerald-500/40'
            }`}
          >
            <div className="flex items-start space-x-4 cursor-pointer" onClick={() => onToggleTask(task.id)}>
              <div className="mt-0.5">
                {task.completed ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-600 hover:text-emerald-400" />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-slate-500">TASK #{idx + 1}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    task.category === 'Learn' ? 'bg-emerald-950 text-emerald-400' :
                    task.category === 'Practice' ? 'bg-blue-950 text-blue-400' :
                    task.category === 'Grammar' ? 'bg-purple-950 text-purple-400' :
                    task.category === 'Coding' ? 'bg-amber-950 text-amber-400' :
                    'bg-indigo-950 text-indigo-400'
                  }`}>
                    {task.category}
                  </span>
                </div>

                <h3 className={`text-sm font-bold ${task.completed ? 'line-through text-slate-500' : 'text-white'}`}>
                  {task.title}
                </h3>
                <p className="text-xs text-slate-400">{task.detail}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab(task.targetTab)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-200 text-xs font-bold transition-all flex items-center space-x-1.5 shrink-0 ml-4"
            >
              <span>Execute</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
