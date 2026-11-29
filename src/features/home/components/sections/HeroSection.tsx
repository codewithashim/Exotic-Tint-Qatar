'use client';

import { useEffect, useRef, useState } from 'react';
import { preload } from 'react-dom';
import { ArrowUpRight, Phone } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { useServices } from '@/features/services';
import { useI18n } from '@/i18n/I18nProvider';
import { MOTION_QUERIES, gsap, inlineX, useGSAP } from '@/lib/gsap';

/** Still shown until (or instead of) the video. It is the LCP element, so it is responsive. */
const HERO_POSTER = ASSETS.hero.poster1024;
const HERO_POSTER_SRCSET = `${ASSETS.hero.poster640} 640w, ${ASSETS.hero.poster768} 768w, ${ASSETS.hero.poster1024} 1024w`;
const HERO_POSTER_SIZES = '100vw';

/**
 * The 2.5 MB background video is optional decoration. It is only fetched after the page has
 * loaded (so it never competes with the LCP image), on screens >= 768px, and not on slow or
 * data-saver connections, or with reduced motion. Everyone else keeps the still image.
 */
function shouldLoadHeroVideo(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia('(min-width: 768px)').matches) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  if (connection?.saveData) return false;
  return !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
}

/**
 * Full-screen video hero with headline, primary CTAs and headline stats.
 *
 * Entrance choreography (GSAP timeline, rebuilt when the language changes):
 * media settles (stays visible: it is the LCP) → badges → headline lines rise from a mask → tagline slides in from the
 * inline-start side (mirrored in Arabic) → body → CTAs → stat tiles → bottom strip.
 */
export default function HeroSection() {
  // The poster is the first thing painted (LCP candidate): fetch the right size with high priority.
  preload(HERO_POSTER, {
    as: 'image',
    fetchPriority: 'high',
    imageSrcSet: HERO_POSTER_SRCSET,
    imageSizes: HERO_POSTER_SIZES,
  });
  const { t, fmt, locale } = useI18n();
  const services = useServices();
  const h = t.home.hero;
  const rootRef = useRef<HTMLElement>(null);
  /** Video source, set only once the page has loaded and the device qualifies. */
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined);
  /** True once the video is actually playing — it then fades in over the still. */
  const [videoPlaying, setVideoPlaying] = useState(false);

  useEffect(() => {
    let idle = 0;
    const start = () => {
      const run = () => shouldLoadHeroVideo() && setVideoSrc(ASSETS.videos.heroStudio);
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(run, { timeout: 3000 })
        : window.setTimeout(run, 1200);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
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
          .fromTo(q('[data-hero-media]'), { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
          .fromTo(q('[data-hero="badge"]'), { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.6 }, 0.15)
          // Headline lines animate in pure CSS (`.hero-rise`) from first paint, not here: the H1
          // must never wait for JavaScript, it is a Largest Contentful Paint candidate.
          .fromTo(q('[data-hero="tagline"]'), { autoAlpha: 0, x: inlineX(-48) }, { autoAlpha: 1, x: 0 }, 0.5)
          .fromTo(q('[data-hero="body"]'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0 }, '-=0.6')
          .fromTo(q('[data-hero="cta"]'), { autoAlpha: 0, y: 24, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.7 }, '-=0.55')
          .fromTo(q('[data-hero="stat"]'), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 0.7 }, '-=0.45')
          .fromTo(q('[data-hero="strip"]'), { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.7 }, '-=0.5');
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [locale], revertOnUpdate: true }
  );

  return (
    <section
      ref={rootRef}
      data-theme-scope="dark"
      className="relative w-full min-h-[calc(100dvh-4.25rem)] flex flex-col justify-between overflow-hidden border-b-4 border-black bg-[#07090e]"
    >
      {/* Still image: first paint and LCP. Responsive, high priority. */}
      <img
        data-hero-media
        src={HERO_POSTER}
        srcSet={HERO_POSTER_SRCSET}
        sizes={HERO_POSTER_SIZES}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-center z-0"
      />
      {/* Background video (decorative, muted): loaded after the page, fades in once playing. */}
      {videoSrc && (
        <video
          data-hero-media
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setVideoPlaying(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center z-0 transition-opacity duration-700 ${
            videoPlaying ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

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
              <span data-hero="line" className="hero-rise block">
                {h.titleLine1}
              </span>
              <span data-hero="line" className="hero-rise block text-lime [animation-delay:90ms]">
                {h.titleAccent}
              </span>
              <span data-hero="line" className="hero-rise block text-fg mt-0.5 [animation-delay:180ms]">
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
