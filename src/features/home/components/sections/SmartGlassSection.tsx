'use client';

import { useEffect, useRef, useState } from 'react';
import { Power } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION_QUERIES } from '@/lib/gsap';
import { SceneViewport, SmartGlassScene } from '../three';

const AUTO_DEMO_MS = 3200;

/**
 * Smart (switchable) glass: a 3D meeting room behind a partition that turns clear / frosted.
 * It demos itself while on screen until the visitor flips the switch themselves.
 */
export default function SmartGlassSection() {
  const { t } = useI18n();
  const s = t.home.smartGlass;
  const sectionRef = useRef<HTMLElement>(null);
  const [powered, setPowered] = useState(false);
  const [userControlled, setUserControlled] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || userControlled || window.matchMedia(MOTION_QUERIES.reduce).matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting) timer = setInterval(() => setPowered((p) => !p), AUTO_DEMO_MS);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [userControlled]);

  const toggle = () => {
    setUserControlled(true);
    setPowered((p) => !p);
  };

  return (
    <section ref={sectionRef} id="smart-glass" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 space-y-5" data-reveal="start">
          <span className="inline-block px-3 py-1 rounded-md bg-[#d9f941] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0px_#000]">
            {s.badge}
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {s.title} <span className="text-lime">{s.titleAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">{s.intro}</p>

          {/* Physical-looking power switch */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              role="switch"
              aria-checked={powered}
              aria-label={s.switchLabel}
              onClick={toggle}
              className={`group relative inline-flex items-center gap-3 ps-2 pe-5 py-2 rounded-full border-2 border-black shadow-[4px_4px_0px_#000] font-extrabold text-xs transition-colors duration-300 cursor-pointer ${
                powered ? 'bg-[#d9f941] text-[#121118]' : 'bg-surface text-fg'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-full border-2 border-black flex items-center justify-center transition-[transform,background-color] duration-300 ${
                  powered ? 'bg-[#121118] text-[#d9f941] rotate-180' : 'bg-surface-2 text-fg-muted'
                }`}
              >
                <Power className="w-4 h-4" />
              </span>
              <span>
                {powered ? s.on : s.off} · {powered ? s.clear : s.private}
              </span>
            </button>
            {!userControlled && <span className="text-xs text-lime font-mono">{s.hint}</span>}
          </div>

          <ul className="space-y-2">
            {s.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-xs sm:text-sm text-fg-dim">
                <span className="mt-0.5 w-4 h-4 shrink-0 rounded bg-[#d9f941] border border-black text-[#121118] text-[10px] font-black flex items-center justify-center">
                  ✓
                </span>
                {point}
              </li>
            ))}
          </ul>

          <SiteLink
            href={ROUTES.service('smart-film')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface hover:bg-[#d9f941] hover:text-[#121118] text-fg font-extrabold text-xs border-2 border-black shadow-[4px_4px_0px_#000] transition-colors"
          >
            {s.cta} <span className="inline-block rtl:-scale-x-100">→</span>
          </SiteLink>
        </div>

        <div className="lg:col-span-7" data-reveal="end">
          <SceneViewport label={s.sceneLabel} className="h-[340px] sm:h-[440px] lg:h-[500px]">
            <SmartGlassScene powered={powered} />
            <span
              className={`pointer-events-none absolute top-3 end-3 px-2.5 py-1 rounded-md border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase transition-colors duration-500 ${
                powered ? 'bg-[#d9f941] text-[#121118]' : 'bg-white text-[#121118]'
              }`}
            >
              {powered ? s.clear : s.private}
            </span>
          </SceneViewport>
        </div>
      </div>
    </section>
  );
}
