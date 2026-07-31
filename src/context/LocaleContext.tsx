import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { t as translate, type Locale } from '../lib/i18n';

const LOCALE_KEY = 'germany_os_locale';
const NAME_KEY = 'germany_os_user_name';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  germanMode: boolean;
  userName: string;
  setUserName: (name: string) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const stored = localStorage.getItem(LOCALE_KEY);
      if (stored === 'en' || stored === 'de') return stored;
    } catch {
      /* ignore */
    }
    return 'en';
  });

  const [userName, setUserNameState] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) || 'Mohit';
    } catch {
      return 'Mohit';
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale === 'de' ? 'de' : 'en';
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_KEY, next);
    } catch {
      /* ignore */
    }
  };

  const setUserName = (name: string) => {
    setUserNameState(name);
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch {
      /* ignore */
    }
  };

  const value: LocaleContextValue = {
    locale,
    setLocale,
    toggleLocale: () => setLocale(locale === 'de' ? 'en' : 'de'),
    germanMode: locale === 'de',
    userName,
    setUserName,
    t: (key, vars) => translate(locale, key, vars),
  };

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
