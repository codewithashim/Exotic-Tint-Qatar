'use client';

import { ArrowUpRight, ChevronLeft, ChevronRight, Instagram } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';

interface ReelsHeaderProps {
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}

/** Section title, Instagram follow link and prev/next controls for the reels showreel. */
export default function ReelsHeader({ onPrev, onNext, className = '' }: ReelsHeaderProps) {
  const { t } = useI18n();
  const r = t.home.reels;
  const arrow =
    'w-11 h-11 rounded-full bg-surface hover:bg-[#d9f941] text-fg hover:text-[#121118] border-2 border-black shadow-[2px_2px_0_#000] hover:shadow-[3px_3px_0_#000] flex items-center justify-center transition-all cursor-pointer';

  return (
    <div className={className}>
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border-2 border-black shadow-[2px_2px_0_#000]">
        <span className="relative flex w-2 h-2">
          <span className="absolute inset-0 rounded-full bg-rose-500 animate-ping" />
          <span className="relative w-2 h-2 rounded-full bg-rose-500" />
        </span>
        <span className="font-mono font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider text-fg">{r.badge}</span>
      </span>

      <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl text-fg tracking-tight leading-[1.04]">
        {r.title} <span className="text-tangerine">{r.titleAccent}</span>
      </h2>
      <p className="mt-3 max-w-xl text-sm text-fg-dim leading-relaxed">{r.intro}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={SITE_CONFIG.socials.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r rtl:bg-gradient-to-l from-[#f45b9a] via-[#f27438] to-[#fbbf24] text-[#121118] font-display font-extrabold text-sm border-2 border-black shadow-[3px_3px_0_#000] hover:shadow-[1px_1px_0_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all whitespace-nowrap"
        >
          <Instagram className="w-4 h-4 shrink-0" />
          {r.follow}
          <ArrowUpRight className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
        </a>
        <div className="flex items-center gap-2 ms-auto">
          <button type="button" onClick={onPrev} aria-label={r.prev} className={arrow}>
            <ChevronLeft className="w-5 h-5 rtl:-scale-x-100" />
          </button>
          <button type="button" onClick={onNext} aria-label={r.next} className={arrow}>
            <ChevronRight className="w-5 h-5 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
}
