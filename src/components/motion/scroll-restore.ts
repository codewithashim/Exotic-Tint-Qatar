/**
 * Keeps the reader's place when switching language: the switcher stores `scrollY`, and the
 * MotionOrchestrator restores it once the page re-renders in the other language.
 */
const KEY = 'i18n-scroll-y';

export function rememberScroll(): void {
  try {
    sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
  } catch {
    /* storage unavailable — the switch still works, scroll just isn't restored */
  }
}

export function consumePendingScroll(): number | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw === null) return null;
    sessionStorage.removeItem(KEY);
    const y = Number(raw);
    return Number.isFinite(y) ? y : null;
  } catch {
    return null;
  }
}
