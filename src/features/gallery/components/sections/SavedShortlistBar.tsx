'use client';

import { type CategoryFilter } from '@/features/gallery/types';
import { useI18n } from '@/i18n/I18nProvider';
import { useSiteNavigation } from '@/hooks/use-site-navigation';

interface SavedShortlistBarProps {
  savedIds: string[];
  categoryFilter: CategoryFilter;
  setCategoryFilter: (filter: CategoryFilter) => void;
}

/** Floating bar summarising bookmarked projects. */
export default function SavedShortlistBar({
  savedIds,
  categoryFilter,
  setCategoryFilter,
}: SavedShortlistBarProps) {
  const { openContact: onOpenContact } = useSiteNavigation();
  const { t } = useI18n();
  const g = t.gallery;

  return (
    <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-lg w-[calc(100%-2rem)] bg-surface/95 backdrop-blur-xl border-2 border-black shadow-[6px_6px_0px_#000] rounded-2xl p-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-xl bg-[#f45b9a] text-[#121118] border border-black font-mono font-extrabold text-xs flex items-center justify-center shrink-0">
          {savedIds.length}
        </span>
        <div className="min-w-0">
          <p className="font-display font-extrabold text-xs sm:text-sm text-fg truncate">
            {g.shortlistTitle}
          </p>
          <p className="font-mono text-[10px] text-fg-muted truncate">
            {g.shortlistBody}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() =>
            setCategoryFilter(categoryFilter === 'saved' ? 'all' : 'saved')
          }
          className="px-3 py-1.5 rounded-xl bg-page hover:bg-[#d9f941] text-fg hover:text-[#121118] font-mono font-extrabold text-[11px] border border-fg/20 transition-colors cursor-pointer"
        >
          {categoryFilter === 'saved' ? g.shortlistShowAll : g.shortlistView}
        </button>
        <button
          type="button"
          onClick={onOpenContact}
          className="px-3 py-1.5 rounded-xl bg-[#f27438] text-[#121118] font-display font-extrabold text-[11px] border border-black shadow-[2px_2px_0px_#000] cursor-pointer"
        >
          {g.quoteSaved}
        </button>
      </div>
    </div>
  );
}
