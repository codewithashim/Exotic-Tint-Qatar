'use client';

import { useServices } from '@/features/services/hooks';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

/** Side-by-side comparison table across all services. */
export default function ServicesComparisonMatrix() {
  const { openService: onSelectService, openContact: onOpenContact } = useSiteNavigation();
  const { t, fmt } = useI18n();
  const h = t.services.hub;
  const ALL_SERVICES = useServices();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div
        data-reveal="scale"
        className="rounded-3xl bg-surface border-2 border-black shadow-[8px_8px_0px_#000] p-6 sm:p-10 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono font-extrabold uppercase text-lime">
              {h.compareEyebrow}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-fg mt-1">
              {fmt(h.compareTitle, { count: ALL_SERVICES.length })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenContact}
            className="text-xs font-mono font-bold text-tangerine underline cursor-pointer"
          >
            {h.comparePackage} <span className="inline-block rtl:-scale-x-100">→</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-reveal data-reveal-stagger>
          {ALL_SERVICES.map((s) => (
            <div
              key={s.slug}
              className="p-4 rounded-2xl bg-page border-2 border-black space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded font-mono font-extrabold text-[11px] ${s.bgClass} text-[#121118] border border-black`}
                  >
                    #{s.num} · {s.shortTitle}
                  </span>
                  <span className="text-[11px] font-mono text-fg-muted">
                    {s.keyStats[0].value}
                  </span>
                </div>
                <p className="font-display font-extrabold text-base text-fg">{s.title}</p>
                <p className="text-xs text-fg-muted">
                  <strong className="text-fg-soft">{h.typicalTime}</strong>{' '}
                  {s.estimatorOptions[0].duration}
                </p>
                <p className="text-xs text-fg-muted">
                  <strong className="text-fg-soft">{h.topSpec}</strong>{' '}
                  {s.estimatorOptions[0].popularFilm}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectService(s.slug)}
                className="w-full mt-2 py-2 px-3 rounded-xl bg-surface hover:bg-[#d9f941] text-fg-soft hover:text-[#121118] font-mono font-extrabold text-xs border border-fg/15 hover:border-black transition-colors cursor-pointer"
              >
                {fmt(h.launchSimulator, { num: s.num })} <span className="inline-block rtl:-scale-x-100">→</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
