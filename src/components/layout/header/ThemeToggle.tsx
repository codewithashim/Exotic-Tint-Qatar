'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { cn } from '@/lib/utils';
import { DEFAULT_THEME, THEME_COLORS, THEME_STORAGE_KEY, resolveTheme, type Theme } from '@/theme/config';

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', THEME_COLORS[theme]));
}

/** Subscribes to changes of `<html data-theme>`. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

/**
 * Sun / moon icon button. Both icons are rendered and CSS shows the right one (no hydration
 * mismatch); the explicit choice is remembered. Without a choice the site stays in DEFAULT_THEME.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const { t, locale } = useI18n();
  // Server snapshot is the default theme; the client reads the real attribute after hydration.
  const isLight = useSyncExternalStore(subscribe, () => currentTheme() === 'light', () => DEFAULT_THEME === 'light');

  // Client-side navigation between locales re-renders <html> without `data-theme` (the inline
  // bootstrap script only runs on full page loads). Re-apply before paint so nothing flashes.
  useLayoutEffect(() => {
    if (!document.documentElement.dataset.theme) applyTheme(resolveTheme());
  }, [locale]);

  const toggle = () => {
    const next: Theme = currentTheme() === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode — the theme still applies for this visit */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? t.theme.toDark : t.theme.toLight}
      title={isLight ? t.theme.toDark : t.theme.toLight}
      className={cn(
        'group relative w-9 h-9 rounded-full bg-fg/[0.06] border border-fg/10 text-fg flex items-center justify-center shrink-0 hover:bg-fg/10 hover:border-fg/20 transition-colors cursor-pointer overflow-hidden',
        className
      )}
    >
      <Sun className="theme-icon-sun w-4 h-4 text-[#f59e0b] transition-transform duration-500 group-hover:rotate-90" />
      <Moon className="theme-icon-moon w-4 h-4 text-lime transition-transform duration-500 group-hover:-rotate-12" />
    </button>
  );
}
