/**
 * Locale configuration and URL helpers.
 *
 * URL policy:
 *  - English (default) is served WITHOUT a prefix:  /services/smart-film
 *  - Arabic is served under /ar:                     /ar/services/smart-film
 *  - `/en/...` is never a public URL — `src/proxy.ts` rewrites unprefixed paths to `/en/...`
 *    internally (so every route lives under `app/[lang]`) and redirects `/en/...` to the bare path.
 *
 * Kept free of `@/` imports so it can run in the proxy and in `node --test`.
 */
export const LOCALES = ['en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Cookie + localStorage key that remembers an explicit language choice. */
export const LOCALE_STORAGE_KEY = 'NEXT_LOCALE';

/** Request header set by the proxy with the resolved locale (read by the global 404). */
export const LOCALE_HEADER = 'x-site-locale';

export const LOCALE_META: Record<
  Locale,
  { dir: 'ltr' | 'rtl'; label: string; shortLabel: string; ogLocale: string; hreflang: string }
> = {
  en: { dir: 'ltr', label: 'English', shortLabel: 'EN', ogLocale: 'en_QA', hreflang: 'en' },
  ar: { dir: 'rtl', label: 'العربية', shortLabel: 'ع', ogLocale: 'ar_QA', hreflang: 'ar' },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function localeDir(locale: Locale): 'ltr' | 'rtl' {
  return LOCALE_META[locale].dir;
}

/** Splits `/ar/services` → `{ locale: 'ar', path: '/services' }`; unprefixed paths are English. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = pathname.match(/^\/(en|ar)(?=\/|$)(.*)$/);
  if (!match) return { locale: DEFAULT_LOCALE, path: pathname || '/' };
  return { locale: match[1] as Locale, path: match[2] || '/' };
}

/** Removes any locale prefix from a pathname: `/ar/gallery` → `/gallery`. */
export function stripLocale(pathname: string): string {
  return splitLocale(pathname).path;
}

/**
 * Public URL path of an internal route in a locale.
 * `localizePath('/gallery', 'ar')` → `/ar/gallery`; `localizePath('/gallery', 'en')` → `/gallery`.
 * Hash fragments and query strings are preserved; external URLs and `#anchors` pass through.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const [, pathname = '/', suffix = ''] = path.match(/^([^?#]*)(.*)$/) ?? [];
  const bare = stripLocale(pathname);
  if (locale === DEFAULT_LOCALE) return `${bare}${suffix}`;
  return `${bare === '/' ? `/${locale}` : `/${locale}${bare}`}${suffix}`;
}
