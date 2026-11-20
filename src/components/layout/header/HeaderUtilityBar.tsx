'use client';

import { Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { useI18n } from '@/i18n/I18nProvider';

/** Slim top strip: opening hours, coverage and the hotline (md+ only). */
export default function HeaderUtilityBar() {
  const { t } = useI18n();
  return (
    <div className="hidden md:block border-b border-fg/[0.06] bg-fg/[0.03]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4 text-[11px] text-fg-muted">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex w-1.5 h-1.5 shrink-0">
            <span className="absolute inset-0 rounded-full bg-[#6ee7b7] animate-ping opacity-75" />
            <span className="relative w-1.5 h-1.5 rounded-full bg-[#6ee7b7]" />
          </span>
          <span className="text-fg-dim font-medium shrink-0">{t.common.hoursLabel}</span>
          <span className="text-fg/15">•</span>
          <span className="truncate">{t.header.utilityCoverage}</span>
        </div>

        <a
          href={SITE_CONFIG.phone.href}
          dir="ltr"
          className="inline-flex items-center gap-1.5 text-fg-soft hover:text-lime font-semibold tabular-nums transition-colors shrink-0"
        >
          <Phone className="w-3 h-3 text-lime" />
          {SITE_CONFIG.phone.display}
        </a>
      </div>
    </div>
  );
}
