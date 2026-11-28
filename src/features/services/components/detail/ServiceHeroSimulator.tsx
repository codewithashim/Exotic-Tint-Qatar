'use client';

import { CheckCircle2, Phone, SlidersHorizontal } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import type { SimulatorOption } from '@/features/services/data/services-data';
import { useDefaultSpecLabels } from '@/features/services/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import type { ServiceDetail } from '@/features/services/data/services-data';

interface ServiceHeroSimulatorProps {
  service: ServiceDetail;
  selectedSimIdx: number;
  setSelectedSimIdx: (index: number) => void;
  activeSim: SimulatorOption;
}

/** Service hero with the interactive film / protection simulator and key stats. */
export default function ServiceHeroSimulator({
  service,
  selectedSimIdx,
  setSelectedSimIdx,
  activeSim,
}: ServiceHeroSimulatorProps) {
  const { t, fmt } = useI18n();
  const d = t.services.detail;
  const defaultSpecLabels = useDefaultSpecLabels();
  const specLabels = service.specLabels ?? defaultSpecLabels;
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Start column: service overview & benefits */}
        <div className="lg:col-span-6 space-y-5" data-reveal="start">
          <div
            className={`inline-block -rotate-1 rtl:rotate-1 ${service.bgClass} text-[#121118] font-mono font-extrabold text-xs px-3.5 py-1 border-2 border-black shadow-[3px_3px_0px_#000]`}
          >
            {fmt(d.badge, { num: service.num, badge: service.badge })}
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[3.4rem] leading-[1.02] tracking-tight text-fg">
            {service.seoHeadline}
          </h1>

          <p className="font-display font-extrabold text-base sm:text-xl text-tangerine leading-snug">
            <span className="inline-block rtl:-scale-x-100">→</span> {service.heroSubheadline}
          </p>

          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">
            {service.longDescription}
          </p>

          {/* 4 Key Bullet Points */}
          <div className="p-5 rounded-2xl bg-surface border-2 border-black shadow-[4px_4px_0px_#000] space-y-2.5">
            <p className="font-mono font-extrabold text-xs uppercase text-lime">
              {fmt(d.whyChoose, { service: service.title })}
            </p>
            <ul className="space-y-2">
              {service.benefitsList.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-fg-soft"
                >
                  <CheckCircle2 className="w-4 h-4 text-mint shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Dual CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <a
              href="#service-booking-ticket"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#f27438] text-[#121118] font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-y-[-2px] transition-transform whitespace-nowrap"
            >
              <span>{fmt(d.bookService, { service: service.shortTitle })}</span>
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

        {/* End column: interactive film / protection simulator */}
        <div className="lg:col-span-6" data-reveal="end">
          <div className="rounded-3xl bg-surface border-2 border-black shadow-[8px_8px_0px_#000] p-5 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-fg/10 pb-4">
              <div>
                <span className="text-[11px] font-mono font-extrabold uppercase text-lime flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{d.labEyebrow}</span>
                </span>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-fg mt-0.5">
                  {service.simulatorTitle}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-white text-[#121118] font-mono font-extrabold text-[11px] border-2 border-black shadow-[2px_2px_0px_#000] shrink-0">
                {d.liveSpec}
              </span>
            </div>

            {/* Visual Preview Frame */}
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border-2 border-black shadow-[4px_4px_0px_#000] bg-[#0d1117]">
              <img
                fetchPriority="high"
                src={service.image}
                alt={service.alt}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-all duration-300 ${activeSim.previewTintOpacity}`}
              />
              {/* Top Floating Spec Pill */}
              <div className="absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white text-[#121118] font-mono font-extrabold text-[11px] border-2 border-black shadow-[2px_2px_0px_#000]">
                  {activeSim.vltOrFinish}
                </span>
                <span
                  className={`px-3 py-1 rounded-full ${service.bgClass} text-[#121118] font-mono font-extrabold text-[11px] border-2 border-black shadow-[2px_2px_0px_#000]`}
                >
                  {activeSim.irRejection}
                </span>
              </div>

              {/* Bottom Overlay Info */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4">
                <p className="font-display font-extrabold text-sm sm:text-base text-fg">
                  {activeSim.label}
                </p>
                <p className="text-xs text-fg-dim mt-0.5">{activeSim.bestFor}</p>
              </div>
            </div>

            {/* Shade / Option Selector Buttons */}
            <div className="space-y-2">
              <p className="text-xs font-mono text-fg-muted">
                {service.simulatorSubtitle}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {service.simulatorOptions.map((opt, idx) => {
                  const isSelected = idx === selectedSimIdx;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedSimIdx(idx)}
                      aria-pressed={isSelected}
                      className={`p-3 rounded-xl border-2 border-black text-start transition-all cursor-pointer ${
                        isSelected
                          ? `${service.bgClass} text-[#121118] font-extrabold shadow-[3px_3px_0px_#000]`
                          : 'bg-page text-fg-soft hover:bg-fg/5'
                      }`}
                    >
                      <p className="text-xs font-display font-extrabold truncate">{opt.label}</p>
                      <p
                        className={`text-[11px] font-mono mt-0.5 ${
                          isSelected ? 'text-black/80 font-bold' : 'text-fg-muted'
                        }`}
                      >
                        {opt.irRejection} · {opt.uvBlock}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Live Spec Mini-Meters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-2.5 rounded-xl bg-page border border-fg/10 text-center">
                <p className="text-[10px] font-mono text-fg-muted uppercase">{specLabels[0]}</p>
                <p className="font-mono font-extrabold text-xs sm:text-sm text-tangerine mt-0.5">
                  {activeSim.irRejection}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-page border border-fg/10 text-center">
                <p className="text-[10px] font-mono text-fg-muted uppercase">{specLabels[1]}</p>
                <p className="font-mono font-extrabold text-xs sm:text-sm text-lime mt-0.5">
                  {activeSim.uvBlock}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-page border border-fg/10 text-center">
                <p className="text-[10px] font-mono text-fg-muted uppercase">{specLabels[2]}</p>
                <p className="font-mono font-extrabold text-xs sm:text-sm text-mint mt-0.5">
                  {activeSim.glareOrStainReduction}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-page border border-fg/10 text-center">
                <p className="text-[10px] font-mono text-fg-muted uppercase">{specLabels[3]}</p>
                <p className="font-mono font-extrabold text-xs sm:text-sm text-violet mt-0.5">
                  {activeSim.warranty}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Key Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10" data-reveal data-reveal-stagger>
        {service.keyStats.map((stat, idx) => {
          const colors = ['bg-[#f27438]', 'bg-[#d9f941]', 'bg-[#6ee7b7]', 'bg-[#f45b9a]'];
          return (
            <div
              key={stat.label}
              className={`${colors[idx % colors.length]} text-[#121118] p-5 rounded-2xl border-2 border-black shadow-[4px_4px_0px_#000]`}
            >
              <p className="text-[11px] font-mono font-extrabold uppercase text-black/70">
                {stat.label}
              </p>
              <p className="font-display font-extrabold text-2xl sm:text-3xl mt-1 font-mono tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs font-bold text-black/80 mt-0.5">{stat.sub}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
