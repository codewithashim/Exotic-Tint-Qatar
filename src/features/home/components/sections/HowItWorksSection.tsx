'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Check, MessageCircle, RotateCcw, Ruler, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import WhatsAppIcon from '@/components/ui/WhatsAppIcon';
import { HOME_SECTIONS } from '@/config/routes';
import { whatsappLink } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';


interface StepStyle {
  Icon: LucideIcon;
  /** Accent colour (always the bright palette — the showcase stage is dark in both themes). */
  accent: string;
}

const STEP_STYLE: StepStyle[] = [
  { Icon: MessageCircle, accent: '#d9f941' },
  { Icon: Ruler, accent: '#6ee7b7' },
  { Icon: Sparkles, accent: '#f27438' },
  { Icon: ShieldCheck, accent: '#f45b9a' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/* ------------------------------------------------------------------------------------------------
 * Step illustrations — pure CSS/SVG, decorative. Each one is remounted (via `key`) whenever its
 * step becomes active, so its entry animation replays.
 * ---------------------------------------------------------------------------------------------- */

function ChatVisual() {
  return (
    <div className="relative w-full max-w-[300px] flex flex-col gap-3">
      <div className="self-start flex items-end gap-2 hiw-in" style={delay(0.05)}>
        <span className="w-8 h-8 rounded-full bg-white/15 border border-white/20 shrink-0" />
        <div className="rounded-2xl rounded-es-md bg-white px-4 py-3 w-48 space-y-1.5">
          <div className="h-2 rounded-full bg-black/70 w-11/12" />
          <div className="h-2 rounded-full bg-black/30 w-2/3" />
        </div>
      </div>
      <div className="self-end rounded-2xl rounded-ee-md bg-[#d9f941] px-4 py-3 w-52 space-y-1.5 hiw-in" style={delay(0.55)}>
        <div className="h-2 rounded-full bg-black/70 w-full" />
        <div className="h-2 rounded-full bg-black/40 w-4/5" />
        <div className="h-2 rounded-full bg-black/25 w-1/2" />
        <div className="flex justify-end gap-0.5 pt-0.5 text-black/60">
          <Check className="w-3 h-3" strokeWidth={3} />
          <Check className="w-3 h-3 -ms-2" strokeWidth={3} />
        </div>
      </div>
      <div className="self-start ms-10 flex gap-1 rounded-full bg-white/10 border border-white/15 px-3 py-2.5 hiw-in" style={delay(1.05)}>
        {[0, 0.15, 0.3].map((d) => (
          <span key={d} className="w-1.5 h-1.5 rounded-full bg-white/70 hiw-dot_1s" style={delay(d)} />
        ))}
      </div>
      <span className="absolute -top-4 -end-2 w-11 h-11 rounded-2xl bg-[#25d366] border-2 border-black flex items-center justify-center text-white shadow-[3px_3px_0_#000] hiw-stamp" style={delay(0.3)}>
        <WhatsAppIcon className="w-5 h-5" />
      </span>
    </div>
  );
}

function SurveyVisual() {
  const swatches = [
    { tint: 'rgb(18 17 24 / 0.35)', r: '-8deg', label: '70%' },
    { tint: 'rgb(18 17 24 / 0.6)', r: '0deg', label: '35%' },
    { tint: 'rgb(18 17 24 / 0.85)', r: '8deg', label: '15%' },
  ];
  return (
    <div className="relative w-full max-w-[300px] aspect-[5/4]">
      {/* Window */}
      <div className="absolute inset-x-8 top-6 bottom-10 rounded-xl border-2 border-white/70 bg-gradient-to-b from-sky-300/40 to-sky-100/10 overflow-hidden hiw-in">
        <div className="absolute inset-y-0 start-1/2 w-0.5 bg-white/60" />
        <div className="absolute top-1/3 -end-4 w-16 h-16 rounded-full bg-[#ffd36e]/70 blur-sm" />
      </div>
      {/* Dimension lines */}
      <div className="absolute top-0 inset-x-8 flex items-center gap-2 text-[10px] font-mono font-bold text-[#6ee7b7] hiw-in" style={delay(0.3)}>
        <span className="flex-1 h-px bg-[#6ee7b7]" />
        <span dir="ltr">240 cm</span>
        <span className="flex-1 h-px bg-[#6ee7b7]" />
      </div>
      <div className="absolute top-6 bottom-10 start-0 w-6 flex flex-col items-center gap-2 text-[10px] font-mono font-bold text-[#6ee7b7] hiw-in" style={delay(0.45)}>
        <span className="flex-1 w-px bg-[#6ee7b7]" />
        <span dir="ltr" className="-rotate-90 whitespace-nowrap">160</span>
        <span className="flex-1 w-px bg-[#6ee7b7]" />
      </div>
      {/* Film swatches fanning out */}
      <div className="absolute bottom-0 inset-x-0 flex justify-center">
        {swatches.map((s, i) => (
          <div
            key={s.label}
            className="-mx-1 w-[70px] h-24 rounded-lg border-2 border-black bg-white origin-bottom shadow-[3px_3px_0_#000] hiw-fan"
            style={{ ...delay(0.6 + i * 0.12), ['--r' as string]: s.r }}
          >
            <div className="m-1.5 h-14 rounded" style={{ background: s.tint }} />
            <p className="text-center text-[9px] font-mono font-extrabold text-black" dir="ltr">
              VLT {s.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function InstallVisual() {
  return (
    <div className="relative w-full max-w-[300px] aspect-[5/4]">
      <div className="absolute inset-0 rounded-2xl border-2 border-white/70 overflow-hidden bg-gradient-to-b from-[#7dd3fc] via-[#fcd9a8] to-[#f9a46b]">
        <div className="absolute top-6 end-8 w-14 h-14 rounded-full bg-[#fff3c4] shadow-[0_0_40px_12px_rgb(255_230_150/0.7)]" />
        <div className="absolute bottom-0 inset-x-0 h-1/3 bg-[#c97a4a]/70 [clip-path:polygon(0_60%,20%_20%,38%_55%,60%_10%,80%_45%,100%_25%,100%_100%,0_100%)]" />
        {/* Tint film being laid */}
        <div className="absolute inset-y-0 start-0 bg-[#121118]/60 hiw-grow" />
        <div className="absolute inset-y-0 start-1/2 w-0.5 bg-white/60" />
      </div>
      {/* Squeegee follows the film edge */}
      <div className="absolute -top-3 -bottom-3 start-0 hiw-grow">
        <div className="absolute inset-y-0 -end-1.5 w-3 rounded-full bg-[#f27438] border-2 border-black shadow-[2px_2px_0_#000]" />
      </div>
      <span className="absolute -bottom-3 -end-3 px-2.5 py-1 rounded-md bg-[#f27438] text-[#121118] border-2 border-black text-[10px] font-mono font-extrabold uppercase shadow-[2px_2px_0_#000] hiw-stamp" style={delay(1.9)}>
        <Sparkles className="inline w-3 h-3 -mt-0.5" /> 0 bubbles
      </span>
    </div>
  );
}

function WarrantyVisual() {
  return (
    <div className="relative w-full max-w-[280px]">
      <div className="rounded-2xl bg-white border-2 border-black p-5 shadow-[5px_5px_0_#000] hiw-in">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[#121118]" />
          <div className="space-y-1">
            <div className="h-2 w-24 rounded-full bg-black/80" />
            <div className="h-1.5 w-14 rounded-full bg-black/30" />
          </div>
        </div>
        <div className="mt-5 space-y-2">
          <div className="h-1.5 rounded-full bg-black/15 w-full" />
          <div className="h-1.5 rounded-full bg-black/15 w-11/12" />
          <div className="h-1.5 rounded-full bg-black/15 w-4/5" />
          <div className="h-1.5 rounded-full bg-black/15 w-2/3" />
        </div>
        <div className="mt-6 flex items-end justify-between">
          <svg viewBox="0 0 90 30" className="w-24 h-8 text-black/70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path
              d="M3 22c8-14 14-18 16-12s-6 14 2 10 10-16 14-10-2 12 6 8 12-12 18-6 8 8 26 2"
              pathLength={1}
              className="[stroke-dasharray:1] hiw-draw_1s"
            />
          </svg>
          <div className="h-1.5 w-12 rounded-full bg-black/15" />
        </div>
      </div>
      <div className="absolute -top-6 -end-6 w-20 h-20">
        <span className="absolute inset-0 rounded-full bg-[#f45b9a]/40 hiw-ping" />
        <span className="absolute inset-0 rounded-full bg-[#f45b9a] border-2 border-black flex items-center justify-center text-[#121118] shadow-[3px_3px_0_#000] hiw-stamp" style={delay(1.1)}>
          <ShieldCheck className="w-9 h-9" strokeWidth={2.25} />
        </span>
      </div>
    </div>
  );
}

const VISUALS = [ChatVisual, SurveyVisual, InstallVisual, WarrantyVisual];


/** How long each step stays on screen while autoplaying (ms). */
const STEP_DURATION = 6500;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const subscribeMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};
/** Autoplay only when the user hasn't asked for reduced motion (off during SSR). */
const useAutoplay = () =>
  useSyncExternalStore(subscribeMotion, () => !window.matchMedia(REDUCED_MOTION).matches, () => false);

/** Dark stage that frames an illustration, with a soft glow in the step's accent colour. */
function Stage({ step, className = '' }: { step: number; className?: string }) {
  const Visual = VISUALS[step];
  return (
    <div aria-hidden="true" data-theme-scope="dark" className={`relative overflow-hidden flex items-center justify-center bg-[#121118] ${className}`}>
      <div
        className="absolute -inset-1/4 opacity-40 blur-3xl transition-[background] duration-700"
        style={{ background: `radial-gradient(circle at 50% 45%, ${STEP_STYLE[step].accent} 0%, transparent 55%)` }}
      />
      <div className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.09)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div key={step} className="relative w-full flex justify-center px-10 py-12">
        <Visual />
      </div>
    </div>
  );
}

/**
 * "How it works" — an autoplaying step tour. Four tabs with live progress bars drive one panel
 * (copy + illustration). Autoplay pauses on hover/focus and off-screen; with reduced motion it
 * never advances by itself.
 */
export default function HowItWorksSection() {
  const { t, fmt } = useI18n();
  const h = t.home.howItWorks;
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const autoplay = useAutoplay();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = !inView || hovering;
  const steps = h.steps;
  const last = steps.length - 1;
  const next = (active + 1) % steps.length;
  const { Icon: ActiveIcon, accent } = STEP_STYLE[active];

  const scrollToBooking = () =>
    document.getElementById(HOME_SECTIONS.booking)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section ref={sectionRef} id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
      {/* Header */}
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4" data-reveal>
        <div>
          <span className="inline-block -rotate-2 px-3 py-1 rounded-md bg-[#f27438] text-[#121118] border-2 border-black font-mono font-extrabold text-[10px] sm:text-[11px] uppercase shadow-[3px_3px_0px_#000]">
            {h.badge}
          </span>
          <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {h.title} <span className="text-lime">{h.titleAccent}</span>
          </h2>
        </div>
        <p className="max-w-sm text-sm text-fg-dim leading-relaxed">{h.intro}</p>
      </div>

      <div onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)} data-reveal>
        {/* Step tabs with live progress */}
        <div role="tablist" aria-label={h.badge} className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {steps.map((step, i) => {
            const { Icon, accent: tabAccent } = STEP_STYLE[i];
            const isActive = i === active;
            const done = i < active;
            return (
              <button
                key={step.title}
                type="button"
                role="tab"
                id={`hiw-tab-${i}`}
                aria-selected={isActive}
                aria-controls="hiw-panel"
                onClick={() => setActive(i)}
                className={`group relative overflow-hidden text-start rounded-2xl border-2 border-black px-4 pt-3.5 pb-5 transition-[background-color,color,transform,box-shadow] duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-[#121118] text-white shadow-[4px_4px_0_#000] -translate-y-0.5'
                    : 'bg-surface text-fg hover:bg-surface-2 shadow-[2px_2px_0_#000]'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono font-extrabold text-[11px] tracking-wider ${isActive ? '' : 'text-fg-muted'}`}
                    style={isActive ? { color: tabAccent } : undefined}
                  >
                    {pad(i + 1)}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      isActive || done ? 'text-[#121118]' : 'bg-surface-2 text-fg-muted'
                    }`}
                    style={isActive || done ? { backgroundColor: tabAccent } : undefined}
                  >
                    {done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : <Icon className="w-3.5 h-3.5" />}
                  </span>
                </span>
                <span className="mt-2 block font-display font-extrabold text-sm sm:text-base leading-tight">{step.title}</span>

                {/* Progress track */}
                <span className={`absolute inset-x-4 bottom-2 h-1 rounded-full overflow-hidden ${isActive ? 'bg-white/15' : 'bg-fg/10'}`}>
                  {isActive && autoplay ? (
                    <span
                      key={`run-${active}`}
                      className="hiw-progress block h-full rounded-full origin-left rtl:origin-right"
                      style={{
                        backgroundColor: tabAccent,
                        animationDuration: `${STEP_DURATION}ms`,
                        animationPlayState: paused ? 'paused' : 'running',
                      }}
                      onAnimationEnd={() => setActive((a) => (a === i ? (i + 1) % steps.length : a))}
                    />
                  ) : (
                    <span
                      className="block h-full rounded-full origin-left rtl:origin-right transition-transform duration-500"
                      style={{ backgroundColor: tabAccent, transform: `scaleX(${done || isActive ? 1 : 0})` }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div
          id="hiw-panel"
          role="tabpanel"
          aria-labelledby={`hiw-tab-${active}`}
          className="mt-4 sm:mt-5 grid lg:grid-cols-12 rounded-[28px] border-2 border-black bg-surface shadow-[8px_8px_0_#000] overflow-hidden"
        >
          <Stage step={active} className="order-first lg:order-last lg:col-span-7 min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] border-b-2 lg:border-b-0 lg:border-s-2 border-black" />

          <div className="lg:col-span-5 flex flex-col p-6 sm:p-8 lg:p-10">
            <div key={active} className="hiw-in">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-xl border-2 border-black flex items-center justify-center text-[#121118] shadow-[2px_2px_0_#000]"
                  style={{ backgroundColor: accent }}
                >
                  <ActiveIcon className="w-5 h-5" />
                </span>
                <span className="font-mono font-bold text-[11px] uppercase tracking-wider text-fg-muted">
                  {fmt(h.stepLabel, { num: pad(active + 1) })} / {pad(steps.length)}
                </span>
              </div>
              <h3 className="mt-5 font-display font-extrabold text-3xl sm:text-4xl text-fg tracking-tight leading-[1.05]">
                {steps[active].title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-fg-dim leading-relaxed">{steps[active].body}</p>
            </div>

            <div className="mt-8 lg:mt-auto pt-6 border-t border-fg/10">
              {active < last ? (
                <button
                  type="button"
                  onClick={() => setActive(next)}
                  className="group w-full flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <span>
                    <span className="block font-mono font-bold text-[10px] uppercase tracking-wider text-fg-muted">{h.upNext}</span>
                    <span className="block mt-0.5 font-display font-extrabold text-base text-fg">{steps[next].title}</span>
                  </span>
                  <span className="w-10 h-10 shrink-0 rounded-full border-2 border-black bg-surface-2 group-hover:bg-[#d9f941] group-hover:text-[#121118] text-fg flex items-center justify-center transition-colors">
                    <span className="inline-block rtl:-scale-x-100">→</span>
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActive(0)}
                  className="group w-full flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <span>
                    <span className="block font-mono font-bold text-[10px] uppercase tracking-wider text-fg-muted">{h.allDone}</span>
                    <span className="block mt-0.5 font-display font-extrabold text-base text-fg">{h.restart}</span>
                  </span>
                  <span className="w-10 h-10 shrink-0 rounded-full border-2 border-black bg-surface-2 group-hover:bg-[#d9f941] group-hover:text-[#121118] text-fg flex items-center justify-center transition-colors">
                    <RotateCcw className="w-4 h-4" />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CTA row */}
        <div className="mt-8 flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <button
            type="button"
            onClick={scrollToBooking}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#d9f941] hover:bg-white text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
          >
            {h.cta} <span className="inline-block rtl:-scale-x-100">→</span>
          </button>
          <a
            href={whatsappLink(h.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-surface hover:bg-[#6ee7b7] hover:text-[#121118] text-fg font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:shadow-[2px_2px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
          >
            <WhatsAppIcon className="w-4 h-4" />
            {h.whatsapp}
          </a>
        </div>
      <p className="sr-only">{h.sceneLabel}</p>
    </section>
  );
}
