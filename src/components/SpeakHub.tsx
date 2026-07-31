import React from 'react';
import { useLocale } from '../context/LocaleContext';
import { SpeakingPractice } from './SpeakingPractice';

interface SpeakHubProps {
  onMinutesLogged?: (minutes: number) => void;
}

export const SpeakHub: React.FC<SpeakHubProps> = ({ onMinutesLogged }) => {
  const { t } = useLocale();

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h2 className="text-xl font-bold text-[var(--text)]">{t('speak.title')}</h2>
        <p className="text-sm text-[var(--text-muted)]">{t('speak.subtitle')}</p>
      </header>
      <SpeakingPractice onMinutesLogged={onMinutesLogged} />
    </div>
  );
};
