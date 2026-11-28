'use client';

import { type ZoneDispatchDetail } from '@/features/about/data/about-data';
import { useServiceAreas } from '@/features/services';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

interface AboutZonesSectionProps {
  activeZone: string;
  setActiveZone: (zone: string) => void;
  setSelectedService: (service: string) => void;
  zoneInfo: ZoneDispatchDetail;
}

/** Interactive dispatch-zone hub with ETA and popular services. */
export default function AboutZonesSection({
  activeZone,
  setActiveZone,
  setSelectedService,
  zoneInfo,
}: AboutZonesSectionProps) {
  const { openService: onSelectService } = useSiteNavigation();
  const { t, fmt, area } = useI18n();
  const a = t.about;
  const SERVICE_AREAS_DATA = useServiceAreas();

  return (
    <section id="about-zones" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4" data-reveal="start">
          <span className="text-xs font-mono font-extrabold uppercase text-tangerine">
            {a.zonesEyebrow}
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-fg leading-tight">
            {a.zonesTitle}
          </h2>
          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">
            {a.zonesLead} <strong className="text-fg">{a.zonesStrong}</strong>
            {a.zonesEnd}
          </p>

          {/* Active Zone Spotlight Card */}
          <div className="p-5 rounded-3xl bg-surface border-2 border-[#d9f941] shadow-[6px_6px_0px_#000] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#d9f941] text-[#121118] font-mono font-extrabold text-xs border border-black">
                {fmt(a.zoneDispatch, { zone: area(activeZone).toUpperCase() })}
              </span>
              <span className="text-xs font-mono font-bold text-mint">{zoneInfo.eta}</span>
            </div>
            <p className="font-display font-extrabold text-base text-fg">
              {fmt(a.mostRequested, { popular: zoneInfo.popular })}
            </p>
            <p className="text-xs text-fg-dim">{zoneInfo.highlight}</p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectService(zoneInfo.slug)}
                className="text-xs font-mono font-extrabold text-lime underline cursor-pointer"
              >
                {fmt(a.explorePopular, { zone: area(activeZone) })} <span className="inline-block rtl:-scale-x-100">→</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5" data-reveal data-reveal-stagger>
          {SERVICE_AREAS_DATA.map((item, idx) => {
            const isSelected = activeZone === item.area;
            return (
              <button
                key={`${item.area}-${idx}`}
                aria-pressed={isSelected}
                type="button"
                onClick={() => {
                  setActiveZone(item.area);
                  setSelectedService(item.service);
                }}
                className={`${item.bg} ${item.rotate} text-[#121118] p-4 rounded-2xl border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-y-[-3px] transition-all text-start flex items-center gap-3.5 cursor-pointer ${
                  isSelected ? 'ring-4 ring-fg' : ''
                }`}
              >
                <span className="w-10 h-10 rounded-xl bg-white/90 border-2 border-black flex items-center justify-center text-lg shrink-0">
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-sm sm:text-base uppercase tracking-tight truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] font-semibold text-black/80 truncate">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
