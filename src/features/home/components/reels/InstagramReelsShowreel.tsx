'use client';

import { useEffect, useRef, useState } from 'react';
import { Heart, Maximize2, Pause, Play } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { HOME_SECTIONS } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import { useBookingSelection } from '@/features/booking';
import { getReels, type ReelSlide } from '@/features/home/data/reels-data';
import { useServiceTitle } from '@/features/services';
import { useAutoplayAllowed } from '@/hooks/use-autoplay-allowed';
import { useSiteNavigation } from '@/hooks/use-site-navigation';
import { useI18n } from '@/i18n/I18nProvider';
import ReelFullscreenModal from './ReelFullscreenModal';
import ReelsHeader from './ReelsHeader';

/** Instagram handle shown on the player, taken from the official profile URL. */
const HANDLE = `@${SITE_CONFIG.socials.instagram.replace(/\/+$/, '').split('/').pop()}`;

/** Timer-driven progress fill; `onEnd` advances the reel. */
function ProgressFill({ seconds, paused, color, onEnd }: { seconds: number; paused: boolean; color: string; onEnd?: () => void }) {
  return (
    <span
      className="reel-progress block h-full origin-left rtl:origin-right"
      style={{ backgroundColor: color, animationDuration: `${seconds}s`, animationPlayState: paused ? 'paused' : 'running' }}
      onAnimationEnd={onEnd}
    />
  );
}

/**
 * Reels showreel: a featured 9:16 player with Instagram-style story bars that fill in real time,
 * next to a playlist of every reel. Tap the player's edges to skip, the middle to pause. Pauses
 * off-screen; with reduced motion nothing advances on its own.
 */
export default function InstagramReelsShowreel() {
  const { openService } = useSiteNavigation();
  const { setService } = useBookingSelection();
  const { t, fmt, locale } = useI18n();
  const r = t.home.reels;
  const serviceTitle = useServiceTitle();
  const reels = getReels(locale);
  const autoplay = useAutoplayAllowed();

  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [fullscreen, setFullscreen] = useState<ReelSlide | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const count = reels.length;
  const reel = reels[active] ?? reels[0];
  const running = autoplay && !userPaused && inView && !fullscreen;
  const go = (i: number) => setActive(((i % count) + count) % count);
  const next = () => go(active + 1);
  const prev = () => go(active - 1);

  const quickBook = (title: string) => {
    setService(title);
    document.getElementById(HOME_SECTIONS.booking)?.scrollIntoView({ behavior: 'smooth' });
  };

  const isLiked = !!liked[reel.id];

  return (
    <section ref={sectionRef} id="instagram-reels-showreel" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* ---------------- Featured player ---------------- */}
        <div className="order-2 lg:order-none lg:col-span-5 lg:row-span-2" data-reveal="start">
          <div
            className="relative mx-auto w-full max-w-[360px] aspect-[9/16] rounded-[28px] overflow-hidden border-2 border-black bg-[#121118] shadow-[8px_8px_0_#000]"
            data-theme-scope="dark"
          >
            {/* Media (slow push-in while playing) */}
            <img
              key={reel.id}
              src={reel.image}
              alt={reel.title}
              referrerPolicy="no-referrer"
              className="reel-media absolute inset-0 w-full h-full object-cover"
              style={{ animationDuration: `${reel.durationSec}s, 0.5s`, animationPlayState: running ? 'running, running' : 'paused, running' }}
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.6)_0%,transparent_24%,transparent_45%,rgb(0_0_0/0.88)_100%)]" />

            {/* Story bars */}
            <div className="absolute top-3 inset-x-3 flex gap-1 z-20">
              {reels.map((item, i) => (
                <span key={item.id} className="flex-1 h-[3px] rounded-full bg-white/30 overflow-hidden">
                  {i === active && autoplay ? (
                    <ProgressFill key={`${item.id}-${active}`} seconds={item.durationSec} paused={!running} color="#fff" onEnd={next} />
                  ) : (
                    <span className="block h-full bg-white" style={{ width: i < active || (i === active && !autoplay) ? '100%' : '0%' }} />
                  )}
                </span>
              ))}
            </div>

            {/* Account row */}
            <div className="absolute top-7 inset-x-3 z-20 flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-[#fbbf24] via-[#f45b9a] to-[#a78bfa] shrink-0">
                <span className="block w-full h-full rounded-full bg-[#d9f941] p-1">
                  <img src={ASSETS.brand.logoMark} alt="" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                </span>
              </span>
              <div className="min-w-0 flex-1 text-white">
                <p className="font-display font-extrabold text-sm leading-tight truncate">Exotic Tint Qatar</p>
                <p className="font-mono text-[10px] text-white/70 truncate" dir="ltr">
                  {HANDLE} · {reel.durationFormatted}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={running ? r.pause : r.play}
                className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current rtl:-scale-x-100" />}
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(reel)}
                aria-label={r.fullscreen}
                className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Tap zones: prev | pause | next (physical sides, like Instagram stories) */}
            <div dir="ltr" className="absolute inset-x-0 top-20 bottom-44 z-10 grid grid-cols-[1fr_1.4fr_1fr]">
              <button type="button" onClick={prev} aria-label={r.prev} className="cursor-w-resize" />
              <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={running ? r.pause : r.play} className="cursor-pointer" />
              <button type="button" onClick={next} aria-label={r.next} className="cursor-e-resize" />
            </div>

            {/* Paused indicator */}
            {!running && autoplay && userPaused && (
              <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white flex items-center justify-center">
                <Play className="w-7 h-7 fill-current ms-1 rtl:-scale-x-100" />
              </span>
            )}

            {/* Caption + actions */}
            <div key={`${reel.id}-caption`} className="reel-fade absolute inset-x-0 bottom-0 z-20 p-4 text-white">
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1">
                  <span
                    className="inline-block px-2 py-0.5 rounded-md font-mono font-extrabold text-[10px] text-[#121118] border border-black"
                    style={{ backgroundColor: reel.accentColor }}
                  >
                    {reel.badgeText}
                  </span>
                  <h3 className="mt-2 font-display font-extrabold text-base sm:text-lg leading-snug">{reel.title}</h3>
                  <p className="mt-1 text-xs text-white/75 line-clamp-2 leading-relaxed">{reel.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLiked((l) => ({ ...l, [reel.id]: !l[reel.id] }))}
                  aria-pressed={isLiked}
                  className="flex flex-col items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <Heart className={`w-6 h-6 transition-transform active:scale-125 ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-white'}`} />
                  <span className="font-mono font-bold text-[11px] tabular-nums">{reel.likes + (isLiked ? 1 : 0)}</span>
                </button>
              </div>
              <p className="mt-2 font-mono text-[10px] text-white/60 truncate">
                {reel.location} · {fmt(r.views, { views: reel.views })}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => quickBook(reel.serviceTitle)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#d9f941] hover:bg-white text-[#121118] font-display font-extrabold text-xs border-2 border-black transition-colors cursor-pointer"
                >
                  {t.common.bookIn60Short}
                </button>
                <button
                  type="button"
                  onClick={() => openService(reel.serviceSlug)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-display font-extrabold text-xs border border-white/25 transition-colors cursor-pointer"
                >
                  {r.specs} <span className="inline-block rtl:-scale-x-100">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------- Header ---------------- */}
        <ReelsHeader onPrev={prev} onNext={next} className="order-1 lg:order-none lg:col-span-7" />

        {/* ---------------- Playlist ---------------- */}
        <ol
          aria-label={r.playlist}
          className="order-3 lg:order-none lg:col-span-7 flex lg:grid lg:grid-cols-2 gap-3 overflow-x-auto lg:overflow-visible no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 lg:pb-0"
          data-reveal="end"
        >
          {reels.map((item, i) => {
            const isActive = i === active;
            return (
              <li key={item.id} className="snap-start shrink-0 w-[270px] sm:w-[300px] lg:w-auto">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={isActive || undefined}
                  aria-label={fmt(r.goTo, { num: item.num })}
                  className={`group relative w-full h-full flex gap-3 p-2.5 rounded-2xl border-2 text-start overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#121118] text-white border-black shadow-[4px_4px_0_#000] -translate-y-0.5'
                      : 'bg-surface text-fg border-fg/10 hover:border-black hover:shadow-[3px_3px_0_#000]'
                  }`}
                >
                  <span className="relative w-16 shrink-0 aspect-[9/16] rounded-lg overflow-hidden bg-surface-2">
                    <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center ${isActive ? 'bg-[#d9f941] text-[#121118]' : 'bg-white/90 text-[#121118]'}`}>
                        {isActive && running ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current ms-px rtl:-scale-x-100" />}
                      </span>
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 flex flex-col py-0.5">
                    <span className="flex items-center gap-2">
                      <span className={`font-mono font-extrabold text-[10px] ${isActive ? 'text-[#d9f941]' : 'text-fg-muted'}`}>{item.num}</span>
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: item.accentColor }} />
                      <span className={`font-mono text-[10px] truncate ${isActive ? 'text-white/60' : 'text-fg-muted'}`}>{serviceTitle(item.serviceTitle)}</span>
                    </span>
                    <span className="mt-1 font-display font-extrabold text-sm leading-snug line-clamp-2">{item.title}</span>
                    <span className={`mt-auto pt-1 font-mono text-[10px] ${isActive ? 'text-white/60' : 'text-fg-muted'}`}>
                      <span dir="ltr">{item.durationFormatted}</span> · {fmt(r.views, { views: item.views })}
                    </span>
                  </span>
                  {/* Live progress for the playing reel */}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
                      {autoplay ? (
                        <ProgressFill key={`${item.id}-${active}-list`} seconds={item.durationSec} paused={!running} color="#d9f941" />
                      ) : (
                        <span className="block h-full w-full bg-[#d9f941]" />
                      )}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {fullscreen && (
        <ReelFullscreenModal
          reel={fullscreen}
          onClose={() => setFullscreen(null)}
          onSelectService={openService}
          onQuickBookService={quickBook}
        />
      )}
    </section>
  );
}

