'use client';

import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';

/** Two crisscrossing diagonal promo ribbons (tilt mirrors in RTL). */
export default function PromoTickerRibbons() {
  const { t, fmt } = useI18n();
  const k = t.home.ticker;
  const phone = SITE_CONFIG.phone.display;

  return (
    <div className="relative py-5 sm:py-6 overflow-hidden select-none my-2" data-reveal="scale">
      <div className="bg-[#f45b9a] text-[#121118] border-y-2 border-black py-2 sm:py-2.5 -rotate-1 rtl:rotate-1 scale-105 shadow-md">
        <div className="flex items-center justify-around gap-6 text-[11px] sm:text-sm font-extrabold tracking-tight whitespace-nowrap overflow-hidden px-4">
          <span>{k.a1}</span>
          <span className="hidden md:inline">{k.a2}</span>
          <span>
            {fmt(k.a3, { phone: '' })}
            <bdi dir="ltr">{phone}</bdi>
          </span>
        </div>
      </div>
      <div className="bg-[#d9f941] text-[#121118] border-y-2 border-black py-2 sm:py-2.5 rotate-1 rtl:-rotate-1 scale-105 -mt-2.5 sm:-mt-3 shadow-lg">
        <div className="flex items-center justify-around gap-6 text-[11px] sm:text-sm font-extrabold tracking-tight whitespace-nowrap overflow-hidden px-4">
          <span>{k.b1}</span>
          <span className="hidden md:inline">{k.b2}</span>
          <span>{k.b3}</span>
        </div>
      </div>
    </div>
  );
}
