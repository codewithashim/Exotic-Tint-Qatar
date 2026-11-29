'use client';

import { useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';

/** Booking & dispatch FAQ accordion. */
export default function ContactFaqSection() {
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const { t } = useI18n();
  const c = t.contact;
  const CONTACT_FAQS = c.faqs;

  return (
    <section id="contact-faqs" className="max-w-6xl mx-auto px-4 sm:px-6">
      <div data-reveal className="rounded-3xl bg-surface border-2 border-black shadow-[6px_6px_0px_#000] p-6 sm:p-10 space-y-6">
        <div>
          <span className="text-xs font-mono font-extrabold uppercase text-lime">
            {c.faqEyebrow}
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-fg mt-1">
            {c.faqTitle}
          </h2>
        </div>

        <div className="space-y-3">
          {CONTACT_FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-page border-2 border-black overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`contact-faq-${idx}`}
                  className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-fg/5 transition-colors"
                >
                  <span className="font-display font-extrabold text-sm sm:text-base text-fg">
                    {faq.q}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#f27438] text-[#121118] border border-black flex items-center justify-center font-mono font-extrabold text-sm shrink-0">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {/* Always in the HTML (crawlable), only shown when open. */}
                <div
                  id={`contact-faq-${idx}`}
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
