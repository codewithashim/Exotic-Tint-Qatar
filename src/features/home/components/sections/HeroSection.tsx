'use client';

import { useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { ArrowUpRight, Pause, Phone, Play } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { useServices } from '@/features/services';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION_QUERIES, gsap, inlineX, useGSAP } from '@/lib/gsap';

/** Poster shown until the video plays (and the LCP image). */
const HERO_POSTER = ASSETS.services.residential;

/**
 * Full-screen video hero with headline, primary CTAs and headline stats.
 *
 * Entrance choreography (GSAP timeline, rebuilt when the language changes):
 * media settles (stays visible: it is the LCP) → badges → headline lines rise from a mask → tagline slides in from the
 * inline-start side (mirrored in Arabic) → body → CTAs → stat tiles → bottom strip.
 */
export default function HeroSection() {
  // The poster is the first thing painted (LCP candidate): fetch it with high priority.
  preload(HERO_POSTER, { as: 'image', fetchPriority: 'high' });
  const { t, fmt, locale } = useI18n();
  const services = useServices();
  const h = t.home.hero;
  const rootRef = useRef<HTMLElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  // Mirrors the <video> element's real state via its play/pause events.
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(true);

  // Respect "reduce motion": keep the still poster instead of an autoplaying video.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      heroVideoRef.current?.pause();
    }
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES, (ctx) => {
        const { reduce } = ctx.conditions as { reduce: boolean };
        const q = gsap.utils.selector(rootRef);
        if (reduce) {
          gsap.set(q('[data-hero]'), { autoAlpha: 1 });
          return;
        }
        gsap
          .timeline({ defaults: { ease: 'power3.out', duration: 0.9 } })
          // Media stays visible (it is the LCP element) and only settles in scale.
          .fromTo(q('video'), { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
          .fromTo(q('[data-hero="badge"]'), { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.6 }, 0.15)
          .fromTo(
            q('[data-hero="line"]'),
            { autoAlpha: 0, yPercent: 60, clipPath: 'inset(0 0 100% 0)' },
            { autoAlpha: 1, yPercent: 0, clipPath: 'inset(0 0 0% 0)', stagger: 0.12 },
            0.3
          )
          .fromTo(q('[data-hero="tagline"]'), { autoAlpha: 0, x: inlineX(-48) }, { autoAlpha: 1, x: 0 }, '-=0.55')
          .fromTo(q('[data-hero="body"]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0 }, '-=0.6')
          .fromTo(q('[data-hero="cta"]'), { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.7 }, '-=0.55')
          .fromTo(q('[data-hero="stat"]'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.7 }, '-=0.45')
          .fromTo(q('[data-hero="strip"]'), { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.7 }, '-=0.5');
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [locale], revertOnUpdate: true }
  );

  const toggleHeroVideo = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) vid.play().catch(() => {});
    else vid.pause();
  };

  return (
    <section
      ref={rootRef}
      data-theme-scope="dark"
      className="relative w-full min-h-[calc(100dvh-4.25rem)] flex flex-col justify-between overflow-hidden border-b-4 border-black bg-[#07090e]"
    >
      {/* Full-screen background video (decorative, muted) */}
      <video
        ref={heroVideoRef}
        src={ASSETS.videos.heroStudio}
        poster={HERO_POSTER}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setHeroVideoPlaying(true)}
        onPause={() => setHeroVideoPlaying(false)}
        className="absolute inset-0 w-full h-full object-cover object-center z-0"
      />

      {/* Contrast scrims — the side scrim follows the reading direction (text side is darker). */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-r rtl:bg-gradient-to-l from-[#07090e]/90 via-[#07090e]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-t from-[#07090e]/85 via-transparent to-[#07090e]/35"
      />

      {/* Top bar */}
      <div className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            data-hero="badge"
            className="-rotate-1 rtl:rotate-1 bg-[#d9f941] text-[#121118] font-mono font-extrabold text-[11px] sm:text-xs px-3 py-1 rounded-lg border-2 border-black shadow-[3px_3px_0px_#000] uppercase tracking-wider"
          >
            {h.badge}
          </span>
          <span
            data-hero="badge"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-fg/20 font-mono text-[11px] font-bold text-mint"
          >
            <span className="w-2 h-2 rounded-full bg-[#6ee7b7] animate-ping" />
            <span>{h.areas}</span>
          </span>
        </div>

 
      </div>

      {/* Hero content over the background video */}
      <div className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 my-auto">
        <div className="max-w-2xl space-y-5 sm:space-y-6">
          <div className="space-y-2.5">
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[4.6rem] leading-[0.94] tracking-tight text-fg drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              <span data-hero="line" className="block">
                {h.titleLine1}
              </span>
              <span data-hero="line" className="inline-flex items-center gap-2 sm:gap-3 flex-wrap">
                <span className="text-lime">{h.titleAccent}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 text-tangerine text-xl sm:text-3xl font-mono select-none -translate-y-1 sm:-translate-y-2"
                >
                  <span>/</span>
                  <span>|</span>
                  <span>\</span>
                </span>
              </span>
              <span data-hero="line" className="block text-fg mt-0.5">
                {fmt(h.titleLine3, { count: services.length })}
              </span>
            </h1>

            <p
              data-hero="tagline"
              className="font-display font-extrabold text-base sm:text-2xl text-tangerine tracking-tight drop-shadow"
            >
              {h.tagline}
            </p>
          </div>

          <p data-hero="body" className="text-xs sm:text-base text-fg-soft max-w-xl leading-relaxed drop-shadow">
            {h.bodyLead}{' '}
            <span className="text-fg font-bold border-b-2 border-[#f27438] pb-0.5">{h.bodyHighlight}</span>{' '}
            {h.bodyMid} <strong className="text-fg">Exotic Tint Qatar</strong>
            {h.bodyEnd}
          </p>

          {/* Primary & secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <a
              href="#booking"
              data-hero="cta"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#f27438] hover:bg-[#d9f941] text-[#121118] font-display font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-0.5 transition-all whitespace-nowrap"
            >
              <span>{t.common.bookIn60}</span>
              <span aria-hidden="true">🔥</span>
            </a>

            <a
              href={SITE_CONFIG.phone.href}
              data-hero="cta"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#d9f941] hover:bg-white text-[#121118] font-mono font-extrabold text-xs sm:text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:-translate-y-0.5 transition-all whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span dir="ltr">{SITE_CONFIG.phone.display}</span>
            </a>

            <SiteLink
              href={ROUTES.gallery}
              data-hero="cta"
              className="group inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-black/70 hover:bg-fg/15 text-fg font-display font-extrabold text-sm border-2 border-fg/30 backdrop-blur-md transition-all whitespace-nowrap cursor-pointer"
            >
              <span>{h.gallery}</span>
              <ArrowUpRight className="w-4 h-4 text-lime rtl:-scale-x-100 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </SiteLink>
          </div>

          {/* 3-stat strip */}
          <div className="pt-2 grid grid-cols-3 gap-2.5 max-w-lg">
            {[
              { value: '96%', label: h.statIr, color: 'text-lime' },
              { value: '99.9%', label: h.statUv, color: 'text-mint' },
              { value: h.statWarrantyValue, label: h.statWarranty, color: 'text-tangerine' },
            ].map((stat) => (
              <div
                key={stat.label}
                data-hero="stat"
                className="p-3 rounded-2xl bg-black/65 backdrop-blur-md border border-fg/20"
              >
                <span className={`font-display font-extrabold text-xl sm:text-2xl ${stat.color} block leading-none`}>
                  {stat.value}
                </span>
                <span className="font-mono text-[10px] uppercase text-fg-soft mt-1 block">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom live operating strip */}
      <div
        data-hero="strip"
        className="relative z-20 w-full bg-black/65 backdrop-blur-md border-t border-fg/15 py-2.5 px-4 sm:px-6"
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-fg-dim">
          <span>
            ★ <strong className="text-lime">Exotic Tint Qatar</strong> — {h.stripLead}
          </span>
          <span className="text-mint font-bold">{h.stripHours}</span>
        </div>
      </div>
    </section>
  );
}
