import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemeMode } from '../context/ThemeContext';

const OPTIONS: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { id: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
  { id: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
  { id: 'system', label: 'System', icon: <Monitor className="w-3.5 h-3.5" /> },
];

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-0.5"
      role="group"
      aria-label="Color theme"
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            title={opt.label}
            aria-label={`${opt.label} theme`}
            aria-pressed={active}
            className={`min-h-[36px] min-w-[36px] px-2 rounded-lg flex items-center justify-center transition-all ${
              active
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {opt.icon}
          </button>
        );
      })}
    </div>
  );
};
