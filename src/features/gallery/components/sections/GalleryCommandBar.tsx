'use client';

import {
  ArrowUpDown,
  Columns,
  Film,
  Heart,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { GALLERY_FILTER_TAGS, getGalleryItems, type GalleryItem } from '@/features/gallery/data/gallery-data';
import { useI18n } from '@/i18n/I18nProvider';
import type { CategoryFilter, LayoutMode, SortMode } from '@/features/gallery/types';

interface GalleryCommandBarProps {
  categoryFilter: CategoryFilter;
  setCategoryFilter: (filter: CategoryFilter) => void;
  activeTag: string;
  setActiveTag: (tag: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  savedIds: string[];
  tagCounts: Record<string, number>;
  filteredItems: GalleryItem[];
  visibleItems: GalleryItem[];
  hasActiveFilters: boolean;
  totalImagesCount: number;
  totalVideosCount: number;
}

/** Sticky command bar: media filter, tag pills, sort, search and layout switch. */
export default function GalleryCommandBar({
  categoryFilter,
  setCategoryFilter,
  activeTag,
  setActiveTag,
  searchQuery,
  setSearchQuery,
  sortMode,
  setSortMode,
  layoutMode,
  setLayoutMode,
  savedIds,
  tagCounts,
  filteredItems,
  visibleItems,
  hasActiveFilters,
  totalImagesCount,
  totalVideosCount,
}: GalleryCommandBarProps) {
  const { t, locale } = useI18n();
  const g = t.gallery;
  const GALLERY_ITEMS = getGalleryItems(locale);
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6">
      <div data-reveal className="rounded-2xl bg-surface border-2 border-black shadow-[6px_6px_0px_#000] p-4 sm:p-5 space-y-4">
        {/* Row 1: Media Type Tabs + Search Input + Sort & View Switcher */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Media Type Segmented Buttons (Including Saved Board) */}
          <div
            role="group"
            aria-label={g.mediaGroup}
            className="flex items-center flex-wrap p-1.5 rounded-xl bg-page border-2 border-black gap-1"
          >
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-2 rounded-lg font-display font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                categoryFilter === 'all'
                  ? 'bg-[#d9f941] text-[#121118] border border-black shadow-[2px_2px_0px_#000]'
                  : 'text-fg-dim hover:text-fg'
              }`}
            >
              <span>{g.allMedia}</span>
              <span className="font-mono text-[10px] opacity-80">({GALLERY_ITEMS.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryFilter('images')}
              className={`px-3 py-2 rounded-lg font-display font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                categoryFilter === 'images'
                  ? 'bg-[#6ee7b7] text-[#121118] border border-black shadow-[2px_2px_0px_#000]'
                  : 'text-fg-dim hover:text-fg'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{g.photos}</span>
              <span className="font-mono text-[10px] opacity-80">({totalImagesCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryFilter('videos')}
              className={`px-3 py-2 rounded-lg font-display font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                categoryFilter === 'videos'
                  ? 'bg-[#f27438] text-[#121118] border border-black shadow-[2px_2px_0px_#000]'
                  : 'text-fg-dim hover:text-fg'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>{g.videos}</span>
              <span className="font-mono text-[10px] opacity-80">({totalVideosCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setCategoryFilter('saved')}
              className={`px-3 py-2 rounded-lg font-display font-extrabold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                categoryFilter === 'saved'
                  ? 'bg-[#f45b9a] text-[#121118] border border-black shadow-[2px_2px_0px_#000]'
                  : 'text-fg-dim hover:text-fg'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${savedIds.length > 0 ? 'fill-current text-pink' : ''}`} />
              <span>{g.saved}</span>
              <span className="font-mono text-[10px] opacity-80">({savedIds.length})</span>
            </button>
          </div>

          {/* Search Input + Sort Selector + Layout Mode Switcher */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-fg-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={g.searchPlaceholder}
                aria-label={g.searchLabel}
                className="w-full ps-9 pe-8 py-2.5 rounded-xl bg-page border-2 border-black text-xs text-fg placeholder:text-fg-faint focus:outline-none focus:border-[#d9f941] font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={g.clearSearch}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative flex items-center bg-page border-2 border-black rounded-xl px-2.5 py-1.5 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-lime me-1.5 shrink-0" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label={g.sortLabel}
                className="bg-transparent font-mono font-extrabold text-[11px] text-fg focus:outline-none cursor-pointer pe-2"
              >
                <option value="featured" className="bg-page">
                  {g.sortFeatured}
                </option>
                <option value="newest" className="bg-page">
                  {g.sortNewest}
                </option>
                <option value="videos-first" className="bg-page">
                  {g.sortVideos}
                </option>
                <option value="photos-first" className="bg-page">
                  {g.sortPhotos}
                </option>
              </select>
            </div>

            {/* 3-Way View Mode Toggle (Grid / Masonry / Case-Study List) */}
            <div className="inline-flex items-center p-1 rounded-xl bg-page border-2 border-black self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('bento')}
                title={g.layoutGridTitle}
                aria-pressed={layoutMode === 'bento'}
                className={`px-2.5 py-1.5 rounded-lg font-mono font-extrabold text-[11px] flex items-center gap-1 cursor-pointer ${
                  layoutMode === 'bento'
                    ? 'bg-[#d9f941] text-[#121118]'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{g.layoutGrid}</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('masonry')}
                title={g.layoutMasonryTitle}
                aria-pressed={layoutMode === 'masonry'}
                className={`px-2.5 py-1.5 rounded-lg font-mono font-extrabold text-[11px] flex items-center gap-1 cursor-pointer ${
                  layoutMode === 'masonry'
                    ? 'bg-[#d9f941] text-[#121118]'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{g.layoutMasonry}</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                title={g.layoutListTitle}
                aria-pressed={layoutMode === 'list'}
                className={`px-2.5 py-1.5 rounded-lg font-mono font-extrabold text-[11px] flex items-center gap-1 cursor-pointer ${
                  layoutMode === 'list'
                    ? 'bg-[#d9f941] text-[#121118]'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{g.layoutList}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Service Category Filter Pills with Live Item Counts */}
        <div className="pt-3 border-t border-fg/10 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-[11px] font-bold text-fg-muted me-1 flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3 text-tangerine" />
              <span>{g.categoryLabel}</span>
            </span>

            {(['All', ...GALLERY_FILTER_TAGS] as const).map((tag) => {
              const active = activeTag.toLowerCase() === tag.toLowerCase();
              const count = tagCounts[tag] ?? 0;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-xl font-mono text-[11px] font-extrabold transition-all cursor-pointer border flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#f27438] text-[#121118] border-black shadow-[2px_2px_0px_#000]'
                      : 'bg-page text-fg-dim border-fg/10 hover:border-fg/30'
                  }`}
                >
                  <span>{g.tags[tag] ?? tag}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                      active ? 'bg-black/20 text-[#121118]' : 'bg-fg/5 text-fg-muted'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Filter Reset & Results Counter */}
          <div className="flex items-center gap-3 font-mono text-[11px] text-fg-muted">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setActiveTag('All');
                  setSearchQuery('');
                }}
                className="text-pink hover:underline font-extrabold cursor-pointer"
              >
                {g.resetFilters}
              </button>
            )}
            <span>
              {g.showingLead} <strong className="text-lime">{visibleItems.length}</strong> {g.showingOf}{' '}
              <strong className="text-fg">{filteredItems.length}</strong> {g.showingEnd}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
