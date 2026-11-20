'use client';

import { Phone, ShieldCheck, Sun, ThermometerSnowflake, Zap } from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useServices } from '@/features/services';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

/** Company story, credentials and project photo collage. */
export default function AboutStorySection() {
  const { openService: onSelectService } = useSiteNavigation();
  const { t } = useI18n();
  const a = t.about;
  const trust = t.home.trust;
  const services = useServices();

  const pillars = [
    { Icon: ThermometerSnowflake, bg: 'bg-[#f27438]', title: trust.heatTitle, body: trust.heatBody },
    { Icon: Sun, bg: 'bg-[#d9f941]', title: trust.uvTitle, body: trust.uvBody },
    { Icon: ShieldCheck, bg: 'bg-[#6ee7b7]', title: trust.privacyTitle, body: trust.privacyBody },
    { Icon: Zap, bg: 'bg-[#f45b9a]', title: trust.energyTitle, body: trust.energyBody },
  ];
  const numbers = [
    { value: '96%', label: a.numIr, color: 'text-lime' },
    { value: '99.9%', label: a.numUv, color: 'text-mint' },
    { value: a.num7Days, label: a.numDispatch, color: 'text-tangerine' },
    { value: a.num10Yrs, label: a.numWarranty, color: 'text-pink' },
  ];

  return (
    <section id="about-story" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Start column: brand story & core pillars */}
        <div className="lg:col-span-6 space-y-5" data-reveal="start">
          <div className="inline-block -rotate-1 rtl:rotate-1 bg-[#f45b9a] text-[#121118] font-mono font-extrabold text-xs px-3.5 py-1 border-2 border-black shadow-[3px_3px_0px_#000]">
            {a.storyBadge}
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.02] tracking-tight text-fg">
            {a.titleLead} <span className="text-lime">{a.titleAccent}</span> {a.titleEnd}
          </h1>

          <p className="font-display font-extrabold text-base sm:text-xl text-tangerine leading-snug">
            {a.tagline}
          </p>

          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">
            {a.storyAt} <strong className="text-fg">Exotic Tint Qatar</strong>
            {a.storyProud} <strong className="text-fg">{a.storyTinting}</strong> {a.storySpecialize}{' '}
            <strong className="text-fg">{a.storyServices}</strong>
            {a.storyMission} <span className="text-lime font-bold">{a.storyMissionHighlight}</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {pillars.map(({ Icon, bg, title, body }) => (
              <div
                key={title}
                className="p-4 rounded-2xl bg-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-8 h-8 rounded-lg ${bg} border-2 border-black flex items-center justify-center text-black shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <h2 className="font-display font-extrabold text-base text-fg">{title}</h2>
                </div>
                <p className="text-xs text-fg-dim leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <a
              href="#about-booking-ticket"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#f27438] text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-y-[-2px] transition-transform whitespace-nowrap"
            >
              <span>{a.bookAudit}</span>
              <span aria-hidden="true">🔥</span>
            </a>
            <a
              href={SITE_CONFIG.phone.href}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-surface text-fg font-bold text-sm border border-fg/30 hover:border-[#d9f941] transition-colors whitespace-nowrap font-mono"
            >
              <Phone className="w-4 h-4 text-lime" />
              <span>
                {t.common.callUs} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
              </span>
            </a>
          </div>
        </div>

        {/* End column: brand crest + project photo mosaic */}
        <div className="lg:col-span-6 space-y-4" data-reveal="end">
          <div className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
            <div className="w-24 h-24 rounded-2xl bg-page border-2 border-black shadow-[4px_4px_0px_#000] p-2 flex items-center justify-center shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ASSETS.brand.logo} alt={a.crestAlt} referrerPolicy="no-referrer" className="w-full h-full object-contain" />
            </div>
            <div className="space-y-1.5 text-center sm:text-start">
              <span className="px-2.5 py-0.5 rounded bg-[#d9f941] border border-black font-mono font-extrabold text-[10px] uppercase">
                {a.officialBadge}
              </span>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">{a.crestTitle}</h2>
              <p className="text-xs font-medium text-black/80 leading-relaxed">{a.crestBody}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {services.slice(0, 4).map((service) => (
              <div
                key={service.slug}
                onClick={() => onSelectService(service.slug)}
                data-tilt
                className="rounded-2xl overflow-hidden border-2 border-black shadow-[4px_4px_0px_#000] bg-surface cursor-pointer group relative aspect-[16/11]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={service.image}
                  alt={service.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3">
                  <span className={`px-2 py-0.5 rounded ${service.bgClass} text-[#121118] font-mono font-extrabold text-[10px] border border-black uppercase`}>
                    {service.num} · {service.shortTitle}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {numbers.map((n) => (
              <div key={n.label} className="p-3.5 rounded-2xl bg-surface border-2 border-black shadow-[3px_3px_0px_#000] text-center">
                <p className={`font-display font-extrabold text-xl ${n.color}`}>{n.value}</p>
                <p className="text-[10px] font-mono text-fg-dim uppercase">{n.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
