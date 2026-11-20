'use client';

import { Sparkles } from 'lucide-react';
import type { ServiceCategory, ServiceDetail } from '@/features/services/data/services-data';
import { QUICK_MATCHER_OPTIONS, type ServicesFilterTab } from '@/features/services/data/services-hub-data';
import { useServiceCategoryLabels, useServices } from '@/features/services/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

interface ServicesHubHeroProps {
  activeTab: ServicesFilterTab;
  setActiveTab: (tab: ServicesFilterTab) => void;
  selectedMatcherSlug: string;
  setSelectedMatcherSlug: (slug: string) => void;
  matchedService: ServiceDetail;
  handleQuickBookService: (serviceTitle: string) => void;
}

/** Hero with category filter tabs and the 60-second "solution matcher". */
export default function ServicesHubHero({
  activeTab,
  setActiveTab,
  selectedMatcherSlug,
  setSelectedMatcherSlug,
  matchedService,
  handleQuickBookService,
}: ServicesHubHeroProps) {
  const { openService: onSelectService } = useSiteNavigation();
  const { t, fmt, isRTL } = useI18n();
  const h = t.services.hub;
  const comma = isRTL ? '،' : ',';
  const ALL_SERVICES = useServices();
  const categoryLabels = useServiceCategoryLabels();
  const FILTER_TABS: { id: ServicesFilterTab; label: string }[] = [
    { id: 'all', label: fmt(h.filterAll, { count: ALL_SERVICES.length }) },
    ...(Object.keys(categoryLabels) as ServiceCategory[]).map((id) => ({
      id,
      label: fmt(h.filterCategory, {
        label: categoryLabels[id],
        count: ALL_SERVICES.filter((s) => s.category === id).length,
      }),
    })),
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Start column: services overview */}
        <div className="lg:col-span-6 space-y-5" data-reveal="start">
          <div className="inline-block -rotate-1 rtl:rotate-1 bg-[#d9f941] text-[#121118] font-mono font-extrabold text-xs px-3.5 py-1 border-2 border-black shadow-[3px_3px_0px_#000]">
            {h.eyebrow}
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.02] tracking-tight text-fg">
            {fmt(h.titleLead, { count: ALL_SERVICES.length })}{' '}
            <span className="text-tangerine">{h.titleAccent}</span> {h.titleEnd}
          </h1>

          <p className="font-display font-extrabold text-base sm:text-xl text-mint leading-snug">
            {h.tagline}
          </p>

          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">
            {h.introLead} <strong className="text-fg">{h.introSun}</strong> {h.introSunTail}{' '}
            <strong className="text-fg">{h.introSurface}</strong> {h.introSurfaceTail}{' '}
            <strong className="text-fg">{h.introFrosted}</strong>
            {comma} <strong className="text-fg">{h.introFabric}</strong>
            {comma} <strong className="text-fg">{h.introWallpaper}</strong>
            {comma}{' '}
            <strong className="text-fg">{h.introSmart}</strong> {h.introOr}{' '}
            <strong className="text-fg">{h.introSafety}</strong>
            {h.introEnd}
          </p>

          {/* Category Filter Pills */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-mono font-bold uppercase text-fg-muted">
              {h.filterLabel}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {FILTER_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2.5 rounded-full text-xs font-extrabold border-2 border-black transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#f27438] text-[#121118] shadow-[3px_3px_0px_#000] -translate-y-0.5'
                        : 'bg-surface text-fg-soft hover:border-fg/30'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* End column: interactive solution matcher */}
        <div className="lg:col-span-6" data-reveal="end">
          <div className="rounded-3xl bg-surface border-2 border-black shadow-[8px_8px_0px_#000] p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-fg/10 pb-4">
              <div>
                <span className="text-[11px] font-mono font-extrabold uppercase text-lime flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{h.finderEyebrow}</span>
                </span>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-fg mt-0.5">
                  {h.finderTitle}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-white text-[#121118] font-mono font-extrabold text-[11px] border-2 border-black shadow-[2px_2px_0px_#000] shrink-0">
                {h.instantMatch}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_MATCHER_OPTIONS.map((opt) => {
                const isSelected = selectedMatcherSlug === opt.slug;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedMatcherSlug(opt.slug)}
                    aria-pressed={isSelected}
                    className={`p-3 rounded-2xl border-2 border-black text-start transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#d9f941] text-[#121118] shadow-[3px_3px_0px_#000]'
                        : 'bg-page text-fg-soft hover:border-fg/30'
                    }`}
                  >
                    <p className="font-display font-extrabold text-xs sm:text-sm leading-tight">
                      {h.matcher[opt.id].label}
                    </p>
                    <p
                      className={`text-[11px] mt-1 line-clamp-1 ${
                        isSelected ? 'text-black/80 font-bold' : 'text-fg-muted'
                      }`}
                    >
                      {h.matcher[opt.id].goal}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Matched Service Spotlight Box */}
            <div
              className={`rounded-2xl ${matchedService.bgClass} text-[#121118] border-2 border-black shadow-[4px_4px_0px_#000] p-4 sm:p-5 space-y-3`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-full sm:w-32 aspect-[16/10] rounded-xl overflow-hidden border-2 border-black bg-[#0d1117] shrink-0">
                  <img
                    src={matchedService.image}
                    alt={matchedService.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-white border border-black font-mono font-extrabold text-[10px] uppercase">
                    {fmt(h.recommended, { num: matchedService.num })}
                  </span>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                    {matchedService.title}
                  </h3>
                  <p className="text-xs font-medium text-black/85 line-clamp-2">
                    {matchedService.desc}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-black/15">
                <button
                  type="button"
                  onClick={() => onSelectService(matchedService.slug)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-page text-[#121118] hover:text-fg font-display font-extrabold text-xs border-2 border-black shadow-[2px_2px_0px_#000] transition-colors cursor-pointer text-center"
                >
                  {h.openSimulator} <span className="inline-block rtl:-scale-x-100">→</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickBookService(matchedService.id)}
                  className="py-2.5 px-4 rounded-xl bg-page text-fg font-display font-extrabold text-xs border-2 border-black cursor-pointer"
                >
                  {t.common.bookIn60Short} 🔥
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
