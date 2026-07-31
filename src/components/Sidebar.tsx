import React from 'react';
import type { NavSection } from '../types';
import { LayoutDashboard, BookOpen, Mic, Briefcase, TrendingUp, X } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';

interface SidebarProps {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  missionRemaining: number;
  isOpenOnMobile?: boolean;
  setIsOpenOnMobile?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  setActiveSection,
  missionRemaining,
  isOpenOnMobile = false,
  setIsOpenOnMobile,
}) => {
  const { t } = useLocale();

  const menuItems: { id: NavSection; labelKey: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', labelKey: 'nav.dashboard', icon: <LayoutDashboard className="w-5 h-5" />, badge: missionRemaining || undefined },
    { id: 'learn', labelKey: 'nav.learn', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'speak', labelKey: 'nav.speak', icon: <Mic className="w-5 h-5" /> },
    { id: 'career', labelKey: 'nav.career', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'progress', labelKey: 'nav.progress', icon: <TrendingUp className="w-5 h-5" /> },
  ];

  const handleClick = (id: NavSection) => {
    setActiveSection(id);
    setIsOpenOnMobile?.(false);
  };

  return (
    <>
      {isOpenOnMobile && (
        <div
          className="fixed inset-0 backdrop-blur-sm z-40 lg:hidden"
          style={{ background: 'var(--overlay)' }}
          onClick={() => setIsOpenOnMobile?.(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-16 left-0 z-50 lg:z-30 w-64 h-[calc(100vh-4rem)] border-r border-[var(--border)] flex flex-col justify-between transition-transform duration-300 backdrop-blur-xl ${
          isOpenOnMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'var(--sidebar-bg, var(--glass-bg))' }}
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)] lg:hidden">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">{t('nav.menu')}</span>
          <button
            onClick={() => setIsOpenOnMobile?.(false)}
            className="p-2 text-[var(--text-muted)] rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto flex-1">
          {menuItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all min-h-[48px] ${
                  active
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={active ? 'text-emerald-500' : ''}>{item.icon}</span>
                  <span>{t(item.labelKey)}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border)]">
          <p className="text-[11px] text-[var(--text-muted)] leading-snug italic">{t('nav.motto')}</p>
        </div>
      </aside>
    </>
  );
};
