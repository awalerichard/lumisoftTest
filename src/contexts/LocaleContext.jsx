'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultLocale, supportedLocales, translate } from '../lib/translations';

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(defaultLocale);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem('mesa:locale');
    if (stored && supportedLocales.includes(stored)) {
      setLocale(stored);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('mesa:locale', locale);
    document.documentElement.lang = locale;
    const secureFlag = window.location.protocol === 'https:' ? '; secure' : '';
    document.cookie = `mesa_locale=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax${secureFlag}`;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      locales: supportedLocales,
      t: (key, vars) => translate(locale, key, vars),
    }),
    [locale]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
