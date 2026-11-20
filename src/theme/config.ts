/**
 * Light / dark theme. The active theme lives on `<html data-theme="light|dark">`; colours come from
 * the tokens in `app/globals.css`. An explicit choice is stored in localStorage; without one the
 * site follows the operating-system setting (`prefers-color-scheme`).
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'etq-theme';

/** Browser UI colour (address bar on mobile) per theme. */
export const THEME_COLORS: Record<Theme, string> = { dark: '#121118', light: '#f6f5f0' };

/** Stored choice, otherwise the OS preference. Browser-only. */
export function resolveTheme(): Theme {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
  if (stored === 'light' || stored === 'dark') return stored;
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/**
 * Inline script run before first paint (no flash of the wrong theme). Kept dependency-free.
 */
export const THEME_BOOTSTRAP = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t;})();`;
