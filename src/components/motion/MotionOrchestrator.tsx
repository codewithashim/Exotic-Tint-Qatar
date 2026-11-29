'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION_QUERIES, ScrollTrigger, gsap, inlineX, useGSAP } from '@/lib/gsap';
import { consumePendingScroll } from './scroll-restore';

/**
 * Declarative scroll reveals. Mark up elements instead of writing GSAP in every section:
 *
 *   <h2 data-reveal>…</h2>                      fade + rise (default, "up")
 *   <div data-reveal="start">…</div>            slide in from the inline-start side
 *   <div data-reveal="end">…</div>              slide in from the inline-end side
 *   <div data-reveal="scale">…</div>            fade + gentle zoom
 *   <ul data-reveal data-reveal-stagger>…</ul>  animates the direct children one after another
 *   <div data-tilt>…</div>                      pointer-follow 3D tilt on hover (fine pointers)
 *
 * "start"/"end" follow the reading direction, so in Arabic (RTL) the x offset is inverted.
 * All reveals use `once: true`, only animate transform/opacity, and are rebuilt (after a full
 * revert) whenever the route or the language changes, then `ScrollTrigger.refresh()` runs.
 *
 * Content is never hidden before JavaScript: elements already on screen when this runs simply stay
 * visible (they are often the Largest Contentful Paint), and only elements below the fold — which
 * nobody is looking at yet — get the reveal animation.
 */
export default function MotionOrchestrator() {
  const pathname = usePathname();
  const { locale } = useI18n();

  useGSAP(
    () => {
      // Restore the scroll position kept across a language switch before measuring triggers.
      const pendingY = consumePendingScroll();
      if (pendingY !== null) window.scrollTo({ top: pendingY, behavior: 'instant' });

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES, (context) => {
        const { reduce } = context.conditions as { reduce: boolean };
        const elements = gsap.utils.toArray<HTMLElement>('[data-reveal]');

        if (reduce) {
          // Reduced motion: everything is simply visible, no transforms.
          gsap.set(elements, { clearProps: 'opacity,visibility,transform' });
          return;
        }

        // Anything that would trigger immediately is already in view: leave it as painted.
        const foldLine = window.innerHeight * 0.88;

        elements.forEach((el) => {
          if (el.getBoundingClientRect().top < foldLine) return;
          const type = el.dataset.reveal || 'up';
          const stagger = el.hasAttribute('data-reveal-stagger');
          const targets = stagger ? (Array.from(el.children) as HTMLElement[]) : [el];
          if (stagger) gsap.set(el, { autoAlpha: 1 });
          if (!targets.length) return;

          const from: gsap.TweenVars = { autoAlpha: 0 };
          if (type === 'start') from.x = inlineX(-56);
          else if (type === 'end') from.x = inlineX(56);
          else if (type === 'scale') from.scale = 0.94;
          else from.y = 36;

          gsap.fromTo(targets, from, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.85,
            ease: 'power3.out',
            stagger: stagger ? 0.08 : 0,
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });

        // Pointer tilt for cards (desktop with a precise pointer only).
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const cleanups = gsap.utils.toArray<HTMLElement>('[data-tilt]').map((card) => {
          gsap.set(card, { transformPerspective: 900 });
          const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
          const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            rotY(((e.clientX - r.left) / r.width - 0.5) * 8);
            rotX(-((e.clientY - r.top) / r.height - 0.5) * 8);
          };
          const onLeave = () => {
            rotX(0);
            rotY(0);
          };
          card.addEventListener('pointermove', onMove);
          card.addEventListener('pointerleave', onLeave);
          return () => {
            card.removeEventListener('pointermove', onMove);
            card.removeEventListener('pointerleave', onLeave);
          };
        });
        return () => cleanups.forEach((fn) => fn());
      });

      // Release the pre-paint guard (it only covers the hero's secondary elements).
      document.documentElement.classList.remove('gsap-pending');
      ScrollTrigger.refresh();

      return () => mm.revert();
    },
    { dependencies: [pathname, locale], revertOnUpdate: true }
  );

  // Late layout shifts (web fonts, images, Arabic font swap) move trigger positions.
  useEffect(() => {
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('load', refresh);
    };
  }, [locale]);

  return null;
}
