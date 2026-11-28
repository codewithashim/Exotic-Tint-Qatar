'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { LOCALE_META, localizePath, type Locale } from './config';
import type { Dictionary } from './dictionaries/en';
import { fmt } from './format';

interface I18nValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  isRTL: boolean;
  /** UI dictionary for the active locale. */
  t: Dictionary;
  /** Fills `{placeholders}` in a dictionary string. */
  fmt: typeof fmt;
  /** Public path of an internal route in the active locale (`/gallery` → `/ar/gallery`). */
  href: (path: string) => string;
  /** Localised label for a booking area / zone value (values stay in English). */
  area: (value: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Provides the active locale and its dictionary to Client Components. The dictionary is passed
 * from the server layout, so only the current language's UI strings are sent to the browser.
 */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}) {
  const value = useMemo<I18nValue>(() => {
    const dir = LOCALE_META[locale].dir;
    return {
      locale,
      dir,
      isRTL: dir === 'rtl',
      t: dictionary,
      fmt,
      href: (path) => localizePath(path, locale),
      area: (v) => dictionary.areas[v] ?? v,
    };
  }, [locale, dictionary]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n() must be used inside <I18nProvider>');
  return ctx;
}
