'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Single place where GSAP plugins are registered. Import `gsap`, `ScrollTrigger` and `useGSAP`
 * from here (never from 'gsap' directly) so registration always happens first.
 */
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({ ease: 'power3.out', duration: 0.8 });
}

export { gsap, ScrollTrigger, useGSAP };

/** Media queries used with `gsap.matchMedia()` across the site. */
export const MOTION_QUERIES = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

/** True when the document is laid out right-to-left (Arabic). */
export function isRTL(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
}

/**
 * Horizontal offset that follows the reading direction: a positive `distance` means
 * "towards the end of the line" (right in English, left in Arabic).
 */
export function inlineX(distance: number): number {
  return isRTL() ? -distance : distance;
}
