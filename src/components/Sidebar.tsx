import React from 'react';
import type { NavTab } from '../types';
import { 
  LayoutDashboard, 
  Bot, 
  Mic, 
  BookMarked, 
  GraduationCap, 
  PenTool, 
  Briefcase, 
  Database, 
  CheckSquare, 
  BarChart3 
} from 'lucide-react';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  uncompletedTasksCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, uncompletedTasksCount }) => {
  const menuItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'mission', label: 'Daily Mission', icon: <CheckSquare className="w-4 h-4" />, badge: uncompletedTasksCount || undefined },
    { id: 'tutor', label: 'AI German Tutor', icon: <Bot className="w-4 h-4" /> },
    { id: 'speaking', label: 'Speaking Practice', icon: <Mic className="w-4 h-4" /> },
    { id: 'vocab', label: 'Vocabulary System', icon: <BookMarked className="w-4 h-4" /> },
    { id: 'grammar', label: 'Grammar Coach', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'writing', label: 'Writing Assistant', icon: <PenTool className="w-4 h-4" /> },
    { id: 'career', label: 'Germany Career Hub', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'rag', label: 'RAG Knowledge Base', icon: <Database className="w-4 h-4" /> },
    { id: 'analytics', label: 'Progress Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-slate-950/60 backdrop-blur-xl flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16 z-30">
      <div className="p-4 space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Core Modules
        </div>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Motto Footer */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/80">
        <div className="glass-card p-3 rounded-xl border border-emerald-900/40">
          <p className="text-[11px] font-semibold text-emerald-400">German OS Motto:</p>
          <p className="text-[10px] text-slate-400 italic mt-0.5 leading-snug">
            "If a feature doesn't help me learn German faster or get to Germany sooner, it doesn't exist."
          </p>
        </div>
      </div>
    </aside>
  );
};
