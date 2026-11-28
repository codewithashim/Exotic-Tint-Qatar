'use client';

import { useRef, useState } from 'react';
import { MessageCircle, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import WhatsAppIcon from '@/components/ui/WhatsAppIcon';
import { HOME_SECTIONS } from '@/config/routes';
import { whatsappLink } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap';
import { HowItWorksScene, SceneViewport } from '../three';
import { stationsReached } from '../three/how-it-works-track';

const STEP_STYLE = [
  { Icon: MessageCircle, bg: 'bg-[#d9f941]', tilt: '-rotate-2' },
  { Icon: Ruler, bg: 'bg-[#6ee7b7]', tilt: 'rotate-1' },
  { Icon: Sparkles, bg: 'bg-[#f27438]', tilt: '-rotate-1' },
  { Icon: ShieldCheck, bg: 'bg-[#f45b9a]', tilt: 'rotate-2' },
];

/**
 * "How it works" — roll the film. Desktop: the stage + step cards pin and scrolling rolls a 3D
 * film roll along a track, lighting up each step. Mobile: the stage sticks to the top while the
 * cards scroll past. Reduced motion: no pinning, every step shown as done.
 */
export default function HowItWorksSection() {
  const { t, fmt } = useI18n();
  const h = t.home.howItWorks;
  const pinRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const progressRef = useRef(0);
  const [reached, setReached] = useState(0);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const onProgress = (self: ScrollTrigger) => {
      progressRef.current = self.progress;
      setReached(stationsReached(self.progress));
    };

    mm.add(
      {
        desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { desktop, mobile } = context.conditions as Record<string, boolean>;
        if (desktop && pinRef.current) {
          ScrollTrigger.create({
            trigger: pinRef.current,
            start: 'top top+=84',
            end: '+=1500',
            pin: true,
            scrub: 0.6,
            onUpdate: onProgress,
          });
        } else if (mobile && stepsRef.current) {
          ScrollTrigger.create({
            trigger: stepsRef.current,
            start: 'top 70%',
            end: 'bottom 75%',
            scrub: 0.6,
            onUpdate: onProgress,
          });
        } else {
          progressRef.current = 1;
          setReached(4);
        }
      }
    );
    return () => mm.revert();
  });

  const current = Math.max(0, reached - 1);
  const scrollToBooking = () =>
    document.getElementById(HOME_SECTIONS.booking)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4" data-reveal>
        <div>
          <span className="inline-block -rotate-2 px-3 py-1 rounded-md bg-[#f27438] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[3px_3px_0px_#000]">
            {h.badge}
          </span>
          <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {h.title} <span className="text-lime">{h.titleAccent}</span>
          </h2>
        </div>
        <p className="max-w-sm text-xs sm:text-sm text-fg-dim leading-relaxed">{h.intro}</p>
      </div>

      <div ref={pinRef}>
        {/* 3D stage (sticky on mobile, pinned with the cards on desktop) */}
        <div className="sticky top-16 z-10 lg:static">
          <SceneViewport label={h.sceneLabel} className="h-[38vh] min-h-[250px] lg:h-[min(48vh,430px)]">
            <HowItWorksScene progress={progressRef} />
            <span className="pointer-events-none absolute top-3 start-3 px-2.5 py-1 rounded-md bg-[#d9f941] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[2px_2px_0px_#000]">
              {fmt(h.stepLabel, { num: Math.max(1, reached) })} / 4
            </span>
            <div className="pointer-events-none absolute bottom-3 inset-x-3 sm:inset-x-5 h-2 rounded-full bg-white/10 border border-black overflow-hidden">
              <div
                className="h-full bg-[#d9f941] origin-left rtl:origin-right transition-transform duration-300"
                style={{ transform: `scaleX(${reached / 4})` }}
              />
            </div>
          </SceneViewport>
        </div>

        {/* Step cards — aligned under the four stations on desktop */}
        <ol ref={stepsRef} className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {h.steps.map((step, i) => {
            const { Icon, bg, tilt } = STEP_STYLE[i];
            const done = i < reached;
            const isCurrent = i === current && reached > 0;
            return (
              <li
                key={step.title}
                className={`relative p-4 sm:p-5 rounded-2xl border-2 border-black transition-[background-color,box-shadow,transform,opacity] duration-500 ${
                  done ? `${bg} text-[#121118]` : 'bg-surface text-fg opacity-70'
                } ${isCurrent ? `${tilt} -translate-y-1 shadow-[6px_6px_0px_#000]` : 'shadow-[3px_3px_0px_#000]'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center ${
                      done ? 'bg-white text-[#121118]' : `${bg} text-[#121118]`
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`font-display font-extrabold text-3xl leading-none ${
                      done ? 'text-black/25' : 'text-fg/15'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-3 font-display font-extrabold text-lg">{step.title}</h3>
                <p className={`mt-1 text-xs leading-relaxed ${done ? 'text-black/80' : 'text-fg-dim'}`}>{step.body}</p>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={scrollToBooking}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#d9f941] hover:bg-white text-[#121118] font-extrabold text-xs border-2 border-black shadow-[4px_4px_0px_#000] transition-colors cursor-pointer"
          >
            {h.cta} <span className="inline-block rtl:-scale-x-100">→</span>
          </button>
          <a
            href={whatsappLink(h.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface hover:bg-[#6ee7b7] hover:text-[#121118] text-fg font-extrabold text-xs border-2 border-black shadow-[4px_4px_0px_#000] transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            {h.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}
