'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import type { ServiceDetail } from '@/features/services/data/services-data';
import { useI18n } from '@/i18n/I18nProvider';

interface ServiceFaqAccordionProps {
  service: ServiceDetail;
}

/** Service-specific FAQ accordion. */
export default function ServiceFaqAccordion({ service }: ServiceFaqAccordionProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const { t, fmt } = useI18n();
  const d = t.services.detail;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div data-reveal className="rounded-3xl bg-surface border-2 border-black shadow-[6px_6px_0px_#000] p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-mono font-extrabold text-lime uppercase">
              {d.faqEyebrow}
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-fg mt-1">
              {fmt(d.faqTitle, { service: service.title })}
            </h2>
          </div>
          <a
            href={SITE_CONFIG.phone.href}
            className="text-xs font-mono font-bold text-tangerine hover:underline"
          >
            {d.faqCall} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi> <span className="inline-block rtl:-scale-x-100">→</span>
          </a>
        </div>

        <div className="space-y-3">
          {service.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-page border-2 border-black overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`service-faq-${idx}`}
                  className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 font-display font-extrabold text-sm sm:text-base text-fg hover:text-lime transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-tangerine transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {/* Always in the HTML (crawlable), only shown when open. */}
                <div
                  id={`service-faq-${idx}`}
                  hidden={!isOpen}
                  className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-fg-dim leading-relaxed border-t border-fg/10 pt-3"
                >
                  {faq.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
