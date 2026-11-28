'use client';

import { ArrowLeft } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';

/** Breadcrumb bar with quick-jump links. */
export default function AboutSubHeader() {
  const { t } = useI18n();
  const a = t.about;
  const jumps = [
    { href: '#about-story', label: a.jumpStory, mark: '↓', markClass: 'text-tangerine' },
    { href: '#about-heat-lab', label: a.jumpLab, mark: '↓', markClass: 'text-lime' },
    { href: '#about-zones', label: a.jumpZones, mark: '↓', markClass: 'text-mint' },
  ];

  return (
    <div className="bg-surface border-b-2 border-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3" data-reveal>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs font-bold">
            <SiteLink
              href={ROUTES.home}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f27438] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-[#d9f941] transition-colors cursor-pointer font-extrabold whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:-scale-x-100" />
              <span>{t.services.backHome}</span>
            </SiteLink>
            <span className="text-fg-faint font-mono">/</span>
            <span className="text-lime font-extrabold whitespace-nowrap">{a.crumb}</span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-page border border-fg/15 font-mono text-[11px] font-bold text-fg-dim whitespace-nowrap">
              {a.hoursBadge}
            </span>
            <a
              href="#about-booking-ticket"
              className="px-3 py-1 rounded-md bg-[#d9f941] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-[11px] font-extrabold hover:bg-[#f27438] transition-colors whitespace-nowrap"
            >
              {a.bookEstimate} ↓
            </a>
          </div>
        </div>

        {/* Quick-jump row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1" data-reveal data-reveal-stagger>
          {jumps.map((j) => (
            <a
              key={j.href}
              href={j.href}
              className="px-3 py-2 rounded-xl bg-page hover:bg-surface-2 text-fg-soft border-2 border-black text-xs font-extrabold flex items-center justify-between transition-colors"
            >
              <span>{j.label}</span>
              <span className={`${j.markClass} font-mono`}>{j.mark}</span>
            </a>
          ))}
          <a
            href="#about-booking-ticket"
            className="px-3 py-2 rounded-xl bg-[#f27438] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] text-xs font-extrabold flex items-center justify-between transition-colors"
          >
            <span>{a.jumpBook}</span>
            <span className="font-mono">🔥</span>
          </a>
        </div>
      </div>
    </div>
  );
}
