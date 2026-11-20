'use client';

import { Search } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';

interface BlogHubSearchHeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

/** Blog hub title and search input. */
export default function BlogHubSearchHeader({ searchQuery, setSearchQuery }: BlogHubSearchHeaderProps) {
  const { t } = useI18n();
  const b = t.blog;
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl" data-reveal="start">
          <div className="inline-block -rotate-1 rtl:rotate-1 bg-[#d9f941] text-[#121118] font-mono font-extrabold text-xs px-3.5 py-1 border-2 border-black shadow-[3px_3px_0px_#000]">
            {b.hubBadge}
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-fg leading-[1.03] tracking-tight">
            {b.hubTitleLead} <span className="text-tangerine">{b.hubTitleAccent}</span> {b.hubTitleEnd}
          </h1>
          <p className="text-xs sm:text-sm text-fg-dim leading-relaxed">{b.hubIntro}</p>
        </div>

        <div className="w-full lg:w-80" data-reveal="end">
          <div className="relative">
            <Search className="w-4 h-4 text-fg-muted absolute start-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={b.searchPlaceholder}
              aria-label={b.searchLabel}
              className="w-full ps-10 pe-4 py-3 rounded-2xl bg-surface border-2 border-black shadow-[4px_4px_0px_#000] text-xs sm:text-sm text-fg placeholder:text-fg-muted focus:outline-none focus:border-[#d9f941]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
