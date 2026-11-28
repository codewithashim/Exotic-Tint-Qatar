'use client';

import { useSyncExternalStore } from 'react';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

/**
 * True when things may advance on their own (carousels, step tours): the visitor has not asked for
 * reduced motion. False during SSR. Use it to skip timer-driven CSS animations entirely, because
 * the global reduced-motion rule shortens every animation to ~0ms (an `animationend` loop).
 */
export function useAutoplayAllowed(): boolean {
  return useSyncExternalStore(subscribe, () => !window.matchMedia(REDUCED_MOTION).matches, () => false);
}
