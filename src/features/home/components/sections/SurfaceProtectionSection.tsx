'use client';

import { useState } from 'react';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';
import { SceneViewport, SurfaceProtectionScene, type SurfaceFinish } from '../three';

const FINISH_ORDER: SurfaceFinish[] = ['marble', 'steel', 'wood'];

/**
 * Surface protection film: a 3D countertop (marble / steel / wood) where spills and a sliding key
 * either bead off the film or stain and scratch the bare surface.
 */
export default function SurfaceProtectionSection() {
  const { t } = useI18n();
  const s = t.home.surface;
  const [finish, setFinish] = useState<SurfaceFinish>('marble');
  const [filmOn, setFilmOn] = useState(true);

  return (
    <section id="surface-protection" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 order-last lg:order-first" data-reveal="start">
          <SceneViewport label={s.sceneLabel} className="h-[340px] sm:h-[440px] lg:h-[500px]">
            <SurfaceProtectionScene finish={finish} filmOn={filmOn} />
            <span
              aria-live="polite"
              className={`pointer-events-none absolute bottom-3 start-3 end-3 sm:end-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-black font-bold text-[11px] sm:text-xs transition-colors duration-500 ${
                filmOn ? 'bg-[#d9f941] text-[#121118]' : 'bg-[#f27438] text-[#121118]'
              }`}
            >
              {filmOn ? <ShieldCheck className="w-4 h-4 shrink-0" /> : <ShieldOff className="w-4 h-4 shrink-0" />}
              {filmOn ? s.statusOn : s.statusOff}
            </span>
          </SceneViewport>
        </div>

        <div className="lg:col-span-5 space-y-5" data-reveal="end">
          <span className="inline-block px-3 py-1 rounded-md bg-[#f45b9a] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0px_#000]">
            {s.badge}
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {s.title} <span className="text-pink">{s.titleAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">{s.intro}</p>

          <div className="space-y-3">
            <div role="radiogroup" aria-label={s.finishLabel} className="flex flex-wrap gap-2">
              {FINISH_ORDER.map((f) => {
                const selected = finish === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setFinish(f)}
                    className={`px-4 py-2 rounded-xl border-2 border-black font-extrabold text-xs transition-[background-color,transform,box-shadow] duration-200 cursor-pointer ${
                      selected
                        ? 'bg-[#f45b9a] text-[#121118] shadow-[3px_3px_0px_#000] -translate-y-0.5'
                        : 'bg-surface text-fg hover:bg-surface-2 shadow-[2px_2px_0px_#000]'
                    }`}
                  >
                    {s.finishes[f]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={filmOn}
              aria-label={s.filmLabel}
              onClick={() => setFilmOn((v) => !v)}
              className="inline-flex items-center gap-3 cursor-pointer"
            >
              <span
                className={`relative w-14 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_#000] transition-colors duration-300 ${
                  filmOn ? 'bg-[#d9f941]' : 'bg-surface-2'
                }`}
              >
                <span
                  className={`absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border-2 border-black transition-[inset-inline-start] duration-300 ${
                    filmOn ? 'start-[calc(100%-1.6rem)]' : 'start-0.5'
                  }`}
                />
              </span>
              <span className="font-extrabold text-xs text-fg">{filmOn ? s.filmOn : s.filmOff}</span>
            </button>
          </div>

          <ul className="space-y-2">
            {s.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-xs sm:text-sm text-fg-dim">
                <span className="mt-0.5 w-4 h-4 shrink-0 rounded bg-[#f45b9a] border border-black text-[#121118] text-[10px] font-black flex items-center justify-center">
                  ✓
                </span>
                {point}
              </li>
            ))}
          </ul>

          <SiteLink
            href={ROUTES.service('surface-protection-film')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface hover:bg-[#f45b9a] hover:text-[#121118] text-fg font-extrabold text-xs border-2 border-black shadow-[4px_4px_0px_#000] transition-colors"
          >
            {s.cta} <span className="inline-block rtl:-scale-x-100">→</span>
          </SiteLink>
        </div>
      </div>
    </section>
  );
}
