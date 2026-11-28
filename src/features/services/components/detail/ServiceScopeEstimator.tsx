'use client';

import { type EstimatorOption } from '@/features/services/data/services-data';
import type { ServiceDetail } from '@/features/services/data/services-data';
import { useI18n } from '@/i18n/I18nProvider';

interface ServiceScopeEstimatorProps {
  service: ServiceDetail;
  selectedEstIdx: number;
  setSelectedEstIdx: (index: number) => void;
  activeEst: EstimatorOption;
}

/** Project scope estimator plus technical comparison table. */
export default function ServiceScopeEstimator({
  service,
  selectedEstIdx,
  setSelectedEstIdx,
  activeEst,
}: ServiceScopeEstimatorProps) {
  const { t, fmt } = useI18n();
  const d = t.services.detail;
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        {/* Start: project scope & time estimator */}
        <div data-reveal="start" className="lg:col-span-6 rounded-3xl bg-surface border-2 border-black shadow-[6px_6px_0px_#000] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="px-3 py-1 rounded bg-[#d9f941] text-[#121118] font-mono font-extrabold text-xs border border-black">
                {d.calcBadge}
              </span>
              <span className="text-xs font-mono text-fg-muted">{d.flatRate}</span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-fg">
              {service.estimatorTitle}
            </h2>
            <p className="text-xs sm:text-sm text-fg-dim">
              {d.calcIntro}
            </p>

            {/* Scope Selector Buttons */}
            <div className="space-y-2.5 pt-1">
              {service.estimatorOptions.map((opt, idx) => {
                const isCurrent = idx === selectedEstIdx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedEstIdx(idx)}
                    aria-pressed={isCurrent}
                    className={`w-full p-4 rounded-2xl border-2 border-black text-start transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-[#f27438] text-[#121118] shadow-[4px_4px_0px_#000]'
                        : 'bg-page text-fg-soft hover:border-fg/30'
                    }`}
                  >
                    <div>
                      <p className="font-display font-extrabold text-sm sm:text-base">
                        {opt.label}
                      </p>
                      <p
                        className={`text-xs font-mono mt-0.5 ${
                          isCurrent ? 'text-black/85 font-bold' : 'text-fg-muted'
                        }`}
                      >
                        {fmt(d.estTime, { duration: opt.duration })}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-extrabold border border-black shrink-0 ${
                        isCurrent ? 'bg-white text-black' : 'bg-surface text-lime'
                      }`}
                    >
                      {isCurrent ? d.selected : d.select}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Scope Details Output */}
            <div className="p-5 rounded-2xl bg-page border-2 border-black space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-fg-muted">{d.estDuration}</span>
                <span className="text-lime font-extrabold">{activeEst.duration}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-fg-muted">{d.recommendedSpec}</span>
                <span className="text-mint font-extrabold">{activeEst.popularFilm}</span>
              </div>
              <div className="pt-2 border-t border-fg/10">
                <p className="text-xs text-fg-dim">
                  <strong className="text-fg">{d.coverage}</strong> {activeEst.coverage}
                </p>
                <p className="text-xs text-tangerine font-semibold mt-1">
                  ★ {activeEst.benefitSummary}
                </p>
              </div>
            </div>
          </div>

          <a
            href="#service-booking-ticket"
            className="w-full py-3.5 px-6 rounded-full bg-[#d9f941] hover:bg-[#e5ff54] text-[#121118] font-display font-extrabold text-xs sm:text-sm text-center border-2 border-black shadow-[4px_4px_0px_#000] transition-colors"
          >
            {fmt(d.lockIn, { label: activeEst.label })} <span className="inline-block rtl:-scale-x-100">→</span>
          </a>
        </div>

        {/* End: technical comparison table */}
        <div data-reveal="end" className="lg:col-span-6 rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[6px_6px_0px_#000] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <span className="px-3 py-1 rounded bg-page text-fg font-mono font-extrabold text-xs">
              {d.proofBadge}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#121118] mt-3">
              {d.proofTitle}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-black/75 mt-1">
              {d.proofIntro}
            </p>

            <div className="mt-6 space-y-3">
              {service.comparisonRows.map((row) => (
                <div
                  key={row.feature}
                  className="p-4 rounded-2xl bg-white border-2 border-black shadow-[3px_3px_0px_#000]"
                >
                  <p className="font-mono font-extrabold text-xs uppercase text-black/60">
                    {row.feature}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#121118]">
                      <span className="w-5 h-5 rounded-full bg-[#6ee7b7] border border-black flex items-center justify-center text-xs shrink-0">
                        ✓
                      </span>
                      <span>{row.exoticTint}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-black/60 font-semibold">
                      <span className="w-5 h-5 rounded-full bg-rose-200 border border-black/40 flex items-center justify-center text-xs shrink-0">
                        ✕
                      </span>
                      <span>{row.standardOption}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified client quote — only shown when the service has a real review */}
          {service.clientReview && (
            <div className="p-4 rounded-2xl bg-[#d9f941] border-2 border-black">
              <p className="text-xs font-extrabold text-[#121118]">
                “{service.clientReview.quote}”
              </p>
              <p className="text-[11px] font-mono font-bold text-black/80 mt-1">
                — {service.clientReview.name} ({service.clientReview.role})
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
