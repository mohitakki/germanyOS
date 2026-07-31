import React, { useEffect, useState } from 'react';
import { Timer, X } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';

const FOCUS_SECONDS = 25 * 60;

interface FocusModeProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const FocusMode: React.FC<FocusModeProps> = ({ open, onClose, onComplete }) => {
  const { t } = useLocale();
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!open) {
      setSecondsLeft(FOCUS_SECONDS);
      setRunning(false);
      return;
    }
    setSecondsLeft(FOCUS_SECONDS);
    setRunning(true);
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      onComplete?.();
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [open, running, secondsLeft, onComplete]);

  if (!open) return null;

  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  const progress = ((FOCUS_SECONDS - secondsLeft) / FOCUS_SECONDS) * 100;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6" style={{ background: 'var(--bg)' }}>
      <button
        type="button"
        onClick={onClose}
        className="absolute top-5 right-5 min-h-[44px] min-w-[44px] rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center"
        aria-label={t('focus.end')}
      >
        <X className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold uppercase tracking-wider mb-8">
        <Timer className="w-4 h-4" />
        <span>{t('focus.active')}</span>
      </div>

      <div className="text-6xl md:text-7xl font-black tabular-nums tracking-tight text-[var(--text)] mb-2">
        {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
      </div>
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-8">
        {t('focus.remaining', {
          m: String(m).padStart(2, '0'),
          s: String(s).padStart(2, '0'),
        })}
      </p>

      <p className="text-sm text-[var(--text-muted)] mb-10 text-center max-w-sm">{t('focus.hint')}</p>

      <div className="w-full max-w-xs h-1.5 rounded-full overflow-hidden mb-10" style={{ background: 'var(--border)' }}>
        <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${progress}%` }} />
      </div>

      {secondsLeft <= 0 ? (
        <p className="text-sm font-semibold text-emerald-500 text-center">{t('focus.done')}</p>
      ) : (
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-3 rounded-xl text-sm font-semibold border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] min-h-[44px]"
        >
          {t('focus.end')}
        </button>
      )}
    </div>
  );
};
