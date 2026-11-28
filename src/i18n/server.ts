import { notFound } from 'next/navigation';
import { isLocale, type Locale } from './config';
import { ar } from './dictionaries/ar';
import { en, type Dictionary } from './dictionaries/en';

const DICTIONARIES: Record<Locale, Dictionary> = { en, ar };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/** Resolves the `[lang]` route param; anything unsupported is a 404. */
export async function resolveLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}

/** Shared props type for pages under `app/[lang]`. */
export interface LangPageProps {
  params: Promise<{ lang: string }>;
}
