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
  BarChart3,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  uncompletedTasksCount: number;
  isOpenOnMobile?: boolean;
  setIsOpenOnMobile?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  uncompletedTasksCount,
  isOpenOnMobile = false,
  setIsOpenOnMobile,
}) => {
  const menuItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'mission', label: 'Daily Mission', icon: <CheckSquare className="w-5 h-5 md:w-4 md:h-4" />, badge: uncompletedTasksCount || undefined },
    { id: 'tutor', label: 'AI German Tutor', icon: <Bot className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'speaking', label: 'Speaking Practice', icon: <Mic className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'vocab', label: 'Vocabulary System', icon: <BookMarked className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'grammar', label: 'Grammar Coach', icon: <GraduationCap className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'writing', label: 'Writing Assistant', icon: <PenTool className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'career', label: 'Germany Career Hub', icon: <Briefcase className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'rag', label: 'RAG Knowledge Base', icon: <Database className="w-5 h-5 md:w-4 md:h-4" /> },
    { id: 'analytics', label: 'Progress Analytics', icon: <BarChart3 className="w-5 h-5 md:w-4 md:h-4" /> },
  ];

  const handleTabClick = (tabId: NavTab) => {
    setActiveTab(tabId);
    if (setIsOpenOnMobile) {
      setIsOpenOnMobile(false);
    }
  };

  return (
    <>
      {/* iPad / Mobile Backdrop Overlay */}
      {isOpenOnMobile && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          style={{ background: 'var(--overlay)' }}
          onClick={() => setIsOpenOnMobile && setIsOpenOnMobile(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-16 left-0 z-50 lg:z-30 w-72 lg:w-64 h-[calc(100vh-4rem)] border-r border-[var(--border)] flex flex-col justify-between transition-transform duration-300 backdrop-blur-xl ${
          isOpenOnMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'var(--sidebar-bg, var(--glass-bg))' }}
      >
        {/* Top Header on iPad overlay */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800/80 lg:hidden">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Navigation</span>
          </div>
          <button
            onClick={() => setIsOpenOnMobile && setIsOpenOnMobile(false)}
            className="p-2 text-slate-400 hover:text-white rounded-lg active:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items list */}
        <div className="p-4 space-y-1.5 overflow-y-auto flex-1 touch-pan-y">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 hidden lg:block">
            Core Modules
          </div>
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 md:py-2.5 rounded-xl text-sm md:text-xs font-medium transition-all active:scale-[0.98] min-h-[46px] ${
                  isActive
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span className="text-slate-200">{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-md text-[11px] md:text-[10px] font-bold ${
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
          <div className="glass-card p-3.5 rounded-xl border border-emerald-900/40">
            <p className="text-[11px] font-semibold text-emerald-400">German OS Motto:</p>
            <p className="text-[10px] text-slate-400 italic mt-0.5 leading-snug">
              "If a feature doesn't help me learn German faster or get to Germany sooner, it doesn't exist."
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
