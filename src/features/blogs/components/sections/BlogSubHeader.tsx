'use client';

import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { BLOG_CATEGORIES } from '@/features/blogs/data/blog-categories';
import { type BlogPost } from '@/features/blogs/data/blogs-data';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { getBlogPosts } from '@/features/blogs/data/blogs-data';
import { useI18n } from '@/i18n/I18nProvider';

interface BlogSubHeaderProps {
  activePost: BlogPost | undefined;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

/** Breadcrumb bar plus category filter tabs. */
export default function BlogSubHeader({
  activePost,
  selectedCategory,
  setSelectedCategory,
}: BlogSubHeaderProps) {
  const { t, fmt, locale } = useI18n();
  const b = t.blog;
  return (
    <div className="bg-surface border-b-2 border-black">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 space-y-3.5">
        {/* Row 1: Back Button + Breadcrumb + Quick Status */}
        <div className="flex flex-wrap items-center justify-between gap-3" data-reveal>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs font-bold">
            {activePost ? (
              <SiteLink
                href={ROUTES.blogs}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#d9f941] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-[#f27438] transition-colors cursor-pointer font-extrabold whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:-scale-x-100" />
                <span>{b.allGuides}</span>
              </SiteLink>
            ) : (
              <SiteLink
                href={ROUTES.home}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f27438] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-[#d9f941] transition-colors cursor-pointer font-extrabold whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0 rtl:-scale-x-100" />
                <span>{t.services.backHome}</span>
              </SiteLink>
            )}

            <span className="text-fg-faint font-mono">/</span>
            <SiteLink
              href={ROUTES.blogs}
              className="text-fg-dim hover:text-fg whitespace-nowrap cursor-pointer"
            >
              {b.crumb}
            </SiteLink>
            {activePost && (
              <>
                <span className="text-fg-faint font-mono">/</span>
                <span className="text-lime font-extrabold truncate max-w-[220px] sm:max-w-md">
                  {activePost.title}
                </span>
              </>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-page border border-fg/15 font-mono text-[11px] font-bold text-fg-dim whitespace-nowrap">
              {fmt(b.guidesBadge, { count: getBlogPosts(locale).length })}
            </span>
            <a
              href={SITE_CONFIG.phone.href}
              className="px-3 py-1 rounded-md bg-[#f27438] text-[#121118] border-2 border-black shadow-[2px_2px_0px_#000] font-mono text-[11px] font-extrabold hover:bg-[#d9f941] transition-colors whitespace-nowrap"
            >
              {b.call} <bdi dir="ltr">{SITE_CONFIG.phone.display}</bdi>
            </a>
          </div>
        </div>

        {/* Row 2: Responsive Category Filter Grid (Zero Horizontal Scrollbar) */}
        <div className="flex flex-wrap gap-2 pt-1" data-reveal data-reveal-stagger>
          {BLOG_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category && !activePost;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 border-black transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#d9f941] text-[#121118] shadow-[3px_3px_0px_#000] -translate-y-0.5'
                    : 'bg-page text-fg-dim hover:text-fg hover:bg-surface-2'
                }`}
              >
                {b.categories[category] ?? category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
