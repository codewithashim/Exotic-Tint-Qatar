'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION_QUERIES } from '@/lib/gsap';

/** Copies of the item set per track — enough to cover ultra-wide screens while one set scrolls out. */
const COPIES = 4;
/** Idle drift (px/s). */
const BASE_SPEED = 55;
/** How strongly page-scroll velocity pushes the ribbons, and how fast that push fades. */
const SCROLL_BOOST = 0.9;
const BOOST_DECAY = 4;
/** Max tilt (deg) added by scroll velocity. */
const MAX_SKEW = 6;

/** Copy strings carry a leading bullet; the ribbons use ✦ separators instead. */
const clean = (text: string) => text.replace(/^\s*[•·]\s*/, '');

interface RibbonProps {
  items: ReactNode[];
  className: string;
  trackRef: (el: HTMLDivElement | null) => void;
  setRef: (el: HTMLDivElement | null) => void;
}

function Ribbon({ items, className, trackRef, setRef }: RibbonProps) {
  const set = (copy: number) => (
    <div key={copy} ref={copy === 0 ? setRef : undefined} aria-hidden={copy > 0 || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span dir="auto" className="px-5 sm:px-7">
            {item}
          </span>
          <span aria-hidden="true" className="ticker-star inline-block text-base sm:text-lg leading-none">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`border-y-2 border-black py-2 sm:py-2.5 overflow-hidden ${className}`}>
      <div
        ref={trackRef}
        dir="ltr"
        className="flex w-max text-[11px] sm:text-sm font-extrabold tracking-tight whitespace-nowrap will-change-transform"
      >
        {Array.from({ length: COPIES }, (_, c) => set(c))}
      </div>
    </div>
  );
}

/**
 * Two crisscrossing diagonal promo ribbons that scroll forever in opposite directions. Real-time:
 * page scroll speeds them up (and reverses them when scrolling back up) and tilts them with the
 * velocity; hovering slows them down. Paused off-screen; static with reduced motion.
 */
export default function PromoTickerRibbons() {
  const { t, fmt } = useI18n();
  const k = t.home.ticker;
  const phone = SITE_CONFIG.phone.display;
  const rootRef = useRef<HTMLDivElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([null, null]);
  const sets = useRef<(HTMLDivElement | null)[]>([null, null]);
  const hovering = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia(MOTION_QUERIES.reduce).matches) return;

    let raf = 0;
    let last = 0;
    let visible = false;
    let lastScrollY = window.scrollY;
    let boost = 0; // px/s from scrolling, signed (+ down, - up)
    let heading = 1; // last scroll direction: 1 forward, -1 reversed
    let hoverFactor = 1;
    const offsets = [0, 0];

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      if (dy !== 0) heading = dy > 0 ? 1 : -1;
      boost = Math.max(-2400, Math.min(2400, boost + dy * SCROLL_BOOST * 10));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      boost *= Math.exp(-BOOST_DECAY * dt);
      hoverFactor += ((hovering.current ? 0.15 : 1) - hoverFactor) * Math.min(1, dt * 6);

      const speed = (BASE_SPEED * heading + boost) * hoverFactor;
      const skew = Math.max(-MAX_SKEW, Math.min(MAX_SKEW, boost / 120));

      for (let i = 0; i < 2; i++) {
        const track = tracks.current[i];
        const width = sets.current[i]?.offsetWidth ?? 0;
        if (!track || !width) continue;
        // Ribbon 0 drifts left, ribbon 1 drifts right.
        offsets[i] = (offsets[i] + (i === 0 ? speed : -speed) * dt) % width;
        if (offsets[i] < 0) offsets[i] += width;
        track.style.transform = `translate3d(${-offsets[i]}px,0,0) skewX(${i === 0 ? -skew : skew}deg)`;
      }
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(root);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', start);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  const pinkItems: ReactNode[] = [
    clean(k.a1),
    clean(k.a2),
    <>
      {clean(fmt(k.a3, { phone: '' }))}
      <bdi dir="ltr">{phone}</bdi>
    </>,
  ];
  const limeItems: ReactNode[] = [clean(k.b1), clean(k.b2), clean(k.b3)];

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => (hovering.current = true)}
      onMouseLeave={() => (hovering.current = false)}
      className="relative py-5 sm:py-6 overflow-hidden select-none my-2"
      data-reveal="scale"
    >
      <Ribbon
        items={pinkItems}
        className="bg-[#f45b9a] text-[#121118] -rotate-1 rtl:rotate-1 scale-105 shadow-md"
        trackRef={(el) => {
          tracks.current[0] = el;
        }}
        setRef={(el) => {
          sets.current[0] = el;
        }}
      />
      <Ribbon
        items={limeItems}
        className="relative bg-[#d9f941] text-[#121118] rotate-1 rtl:-rotate-1 scale-105 -mt-2.5 sm:-mt-3 shadow-lg"
        trackRef={(el) => {
          tracks.current[1] = el;
        }}
        setRef={(el) => {
          sets.current[1] = el;
        }}
      />
    </div>
  );
}
