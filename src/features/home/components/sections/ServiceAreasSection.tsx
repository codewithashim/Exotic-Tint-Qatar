'use client';

import { useServiceAreas } from '@/features/services';
import { useBookingSelection } from '@/features/booking';
import { HOME_SECTIONS } from '@/config/routes';
import { useI18n } from '@/i18n/I18nProvider';

/** Clickable area "stickers" that pre-select area + service in the booking ticket below. */
export default function ServiceAreasSection() {
  const { area: selectedArea, setArea, setService } = useBookingSelection();
  const { t } = useI18n();
  const a = t.home.areas;
  const areas = useServiceAreas();

  const handleStickerClick = (area: string, service: string) => {
    setArea(area);
    setService(service);
    document.getElementById(HOME_SECTIONS.booking)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="areas" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 space-y-4" data-reveal="start">
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.02] tracking-tight">
            {a.title} <span className="text-tangerine">{a.titleAccent}</span>
          </h2>
          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">
            {a.bodyLead} <strong className="text-fg">{a.bodyStrong}</strong>
            {a.bodyEnd}
          </p>
          <p className="text-xs text-lime font-mono">
            {a.hint} <span className="inline-block rtl:-scale-x-100">→</span>
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4" data-reveal data-reveal-stagger>
          {areas.map((item, idx) => {
            const isSelected = selectedArea === item.area;
            return (
              <button
                key={`${item.area}-${idx}`}
                type="button"
                onClick={() => handleStickerClick(item.area, item.service)}
                aria-pressed={isSelected}
                className={`${item.bg} ${item.rotate} hover:rotate-0 hover:scale-[1.03] transition-transform duration-300 text-start p-3.5 rounded-xl border-2 border-black shadow-[4px_4px_0px_#000] flex items-center gap-3 text-[#121118] cursor-pointer ${
                  isSelected ? 'ring-4 ring-fg' : ''
                }`}
              >
                <span className="w-9 h-9 rounded-lg bg-black/10 border border-black/20 flex items-center justify-center text-lg shrink-0">
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-sm tracking-tight uppercase truncate">{item.title}</p>
                  <p className="text-[11px] font-medium text-black/80 truncate">{item.sub}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
