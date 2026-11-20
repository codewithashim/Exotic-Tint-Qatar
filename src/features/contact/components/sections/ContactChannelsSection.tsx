'use client';

import { ArrowRight, Clock, Phone, Truck } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';

/** Hero plus the four direct contact channel cards. */
export default function ContactChannelsSection() {
  const { t } = useI18n();
  const c = t.contact;
  return (
    <section id="contact-channels" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
      <div className="max-w-3xl space-y-3" data-reveal="start">
        <div className="inline-block -rotate-1 rtl:rotate-1 bg-[#f27438] text-[#121118] font-mono font-extrabold text-xs px-3.5 py-1 border-2 border-black shadow-[3px_3px_0px_#000]">
          {c.heroBadge}
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.4rem] text-fg leading-[1.02] tracking-tight">
          {c.heroTitleLead} <span className="text-lime">Exotic Tint Qatar</span> {c.heroTitleEnd}
        </h1>
        <p className="text-xs sm:text-base text-fg-dim leading-relaxed">
          {t.home.booking.contactLead}{' '}
          <strong className="text-fg font-mono" dir="ltr">
            {SITE_CONFIG.phone.display}
          </strong>{' '}
          {t.home.booking.contactBody}{' '}
          <strong className="text-tangerine">{t.home.booking.contactEnd}</strong>
        </p>
      </div>

      {/* 4 Direct Channel Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" data-reveal data-reveal-stagger>
        {/* Card 1: Direct Phone */}
        <a
          href={SITE_CONFIG.phone.href}
          className="rounded-3xl bg-[#f27438] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 flex flex-col justify-between hover:translate-y-[-3px] transition-transform group"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-11 h-11 rounded-2xl bg-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                <Phone className="w-5 h-5 text-[#121118]" />
              </span>
              <span className="px-2.5 py-0.5 rounded bg-white border border-black font-mono font-extrabold text-[10px] uppercase">
                {c.directLine}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl leading-tight">
              {c.callDirectly}
            </h2>
            <p dir="ltr" className="font-mono font-extrabold text-xl sm:text-2xl tracking-tight underline text-start rtl:text-end">
              {SITE_CONFIG.phone.display}
            </p>
            <p className="text-xs font-semibold text-black/80">
              {c.callBody}
            </p>
          </div>
          <span className="mt-4 pt-3 border-t border-black/20 text-xs font-mono font-extrabold flex items-center justify-between">
            <span>{c.tapToCall}</span>
            <ArrowRight className="w-4 h-4 rtl:-scale-x-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
          </span>
        </a>

        {/* Card 2: Operating Hours */}
        <div className="rounded-3xl bg-[#d9f941] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-11 h-11 rounded-2xl bg-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                <Clock className="w-5 h-5 text-[#121118]" />
              </span>
              <span className="px-2.5 py-0.5 rounded bg-white border border-black font-mono font-extrabold text-[10px] uppercase">
                {c.sevenDays}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl leading-tight">
              {c.businessHours}
            </h2>
            <p className="font-display font-extrabold text-2xl tracking-tight">
              {t.common.hoursLabel}
            </p>
            <p className="text-xs font-semibold text-black/80">
              {c.hoursBody}
            </p>
          </div>
          <span className="mt-4 pt-3 border-t border-black/20 text-xs font-mono font-extrabold">
            {c.slots}
          </span>
        </div>

        {/* Card 3: Coverage Areas */}
        <a
          href="#contact-zones"
          className="rounded-3xl bg-[#6ee7b7] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 flex flex-col justify-between hover:translate-y-[-3px] transition-transform"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="w-11 h-11 rounded-2xl bg-white border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center">
                <Truck className="w-5 h-5 text-[#121118]" />
              </span>
              <span className="px-2.5 py-0.5 rounded bg-white border border-black font-mono font-extrabold text-[10px] uppercase">
                {c.mobileStudio}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl leading-tight">
              {c.areasTitle}
            </h2>
            <p className="font-display font-extrabold text-base leading-snug">
              {c.areasList}
            </p>
            <p className="text-xs font-semibold text-black/80">
              {c.areasBody}
            </p>
          </div>
          <span className="mt-4 pt-3 border-t border-black/20 text-xs font-mono font-extrabold">
            {c.selectArea} ↓
          </span>
        </a>

        {/* Card 4: Official Brand & Socials */}
        <div className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-page border-2 border-black p-1 flex items-center justify-center">
                <img
                  src={ASSETS.brand.logoMark}
                  alt={c.logoAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="px-2.5 py-0.5 rounded bg-[#f45b9a] border border-black font-mono font-extrabold text-[10px] uppercase">
                {c.socialBadge}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl leading-tight">
              {c.followTitle}
            </h2>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="px-2.5 py-1 rounded-full bg-page text-fg font-mono text-[11px] font-bold">
                Facebook
              </span>
              <span className="px-2.5 py-1 rounded-full bg-page text-fg font-mono text-[11px] font-bold">
                Instagram
              </span>
              <span className="px-2.5 py-1 rounded-full bg-page text-fg font-mono text-[11px] font-bold">
                TikTok
              </span>
            </div>
          </div>
          <span className="mt-4 pt-3 border-t border-black/20 text-xs font-mono font-extrabold">
            {c.rated}
          </span>
        </div>
      </div>
    </section>
  );
}
