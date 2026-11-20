'use client';

import { ArrowLeft } from 'lucide-react';
import { useServices } from '@/features/services/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import type { ServiceDetail } from '@/features/services/data/services-data';

interface ServiceDetailSubHeaderProps {
  service: ServiceDetail;
}

/** Breadcrumb bar with a switcher between all service pages. */
export default function ServiceDetailSubHeader({ service }: ServiceDetailSubHeaderProps) {
  const { t, fmt } = useI18n();
  const d = t.services.detail;
  const ALL_SERVICES = useServices();
  return (
    <div className="bg-surface border-b-2 border-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        {/* Top Row: Back to Home + Full Breadcrumb + Quick Status */}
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
            <span className="text-fg-muted whitespace-nowrap">{d.crumbDetails}</span>
            <span className="text-fg-faint font-mono">/</span>
            <span className="text-lime font-extrabold whitespace-nowrap">
              {service.title}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-page border border-fg/15 font-mono text-[11px] font-bold text-fg-dim whitespace-nowrap">
              {fmt(d.solutionOf, { num: service.num, total: String(ALL_SERVICES.length).padStart(2, '0') })}
            </span>
            <a
              href="#service-booking-ticket"
              className="px-3 py-1 rounded-md bg-[#d9f941] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-[11px] font-extrabold hover:bg-[#f27438] transition-colors whitespace-nowrap"
            >
              {d.fastQuote} ↓
            </a>
          </div>
        </div>

        {/* Bottom row: switcher between all service pages */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1" data-reveal data-reveal-stagger>
          {ALL_SERVICES.map((item) => {
            const isCurrent = item.slug === service.slug;
            return (
              <SiteLink
                key={item.slug}
                href={ROUTES.service(item.slug)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-start border-2 border-black transition-all cursor-pointer flex items-center gap-2 ${
                  isCurrent
                    ? `${item.bgClass} text-[#121118] shadow-[3px_3px_0px_#000] -translate-y-0.5`
                    : 'bg-page text-fg-dim hover:text-fg hover:bg-surface-2 hover:border-fg/30'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md font-mono text-[10px] font-extrabold flex items-center justify-center shrink-0 border ${
                    isCurrent
                      ? 'bg-white text-[#121118] border-black'
                      : 'bg-surface text-lime border-fg/15'
                  }`}
                >
                  {item.num}
                </span>
                <span className="text-[11px] font-extrabold leading-tight truncate">
                  {item.shortTitle}
                </span>
              </SiteLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
