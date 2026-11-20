'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';
import { rememberScroll } from '@/components/motion/scroll-restore';
import { LOCALE_META, LOCALE_STORAGE_KEY, localizePath, type Locale } from '@/i18n/config';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Persists an explicit choice: localStorage for the client, a cookie so the proxy can honour it. */
function persistLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* private mode — the cookie below is enough */
  }
  document.cookie = `${LOCALE_STORAGE_KEY}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

/**
 * Compact one-tap language toggle: shows the *other* language ("العربية" on English pages,
 * "English" on Arabic pages). Keeps the same page, query, hash and scroll position.
 */
export default function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, t, fmt } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const target: Locale = locale === 'ar' ? 'en' : 'ar';
  const targetMeta = LOCALE_META[target];

  // If the cookie was cleared but localStorage still remembers a choice, restore the cookie.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && !document.cookie.includes(`${LOCALE_STORAGE_KEY}=`)) {
        document.cookie = `${LOCALE_STORAGE_KEY}=${stored}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      }
    } catch {
      /* ignore */
    }
  }, []);

  const switchLanguage = () => {
    persistLocale(target);
    rememberScroll();
    router.push(`${localizePath(pathname, target)}${window.location.search}${window.location.hash}`, {
      scroll: false,
    });
  };

  return (
    <button
      type="button"
      lang={target}
      onClick={switchLanguage}
      aria-label={fmt(t.language.switchTo, { language: targetMeta.label })}
      title={fmt(t.language.switchTo, { language: targetMeta.label })}
      className={cn(
        'group inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-fg/[0.06] border border-fg/10 text-fg-soft hover:text-fg hover:bg-fg/10 hover:border-fg/20 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0',
        className
      )}
    >
      <Globe className="w-4 h-4 text-lime transition-transform duration-500 group-hover:rotate-180" />
      <span
        className={cn(
          'text-[13px] font-semibold leading-none',
          target === 'ar' && 'font-[family-name:var(--font-cairo)]'
        )}
      >
        {target === 'ar' ? targetMeta.label : 'English'}
      </span>
    </button>
  );
}
