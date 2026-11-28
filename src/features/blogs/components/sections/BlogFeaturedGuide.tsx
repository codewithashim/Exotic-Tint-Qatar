'use client';

import { ArrowRight } from 'lucide-react';
import SiteLink from '@/components/ui/SiteLink';
import { ROUTES } from '@/config/routes';
import { getBlogPosts } from '@/features/blogs/data/blogs-data';
import { formatMonthYear } from '@/i18n/dates';
import { useI18n } from '@/i18n/I18nProvider';

interface BlogFeaturedGuideProps {
  handleOpenPost: (slug: string) => void;
}

/** Featured flagship guide card. */
export default function BlogFeaturedGuide({ handleOpenPost }: BlogFeaturedGuideProps) {
  const { t, fmt, locale } = useI18n();
  const b = t.blog;
  const BLOG_POSTS = getBlogPosts(locale);
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6">
      <div
        data-reveal="scale"
        onClick={() => handleOpenPost(BLOG_POSTS[0].slug)}
        className="rounded-3xl bg-[#f7efe1] text-[#121118] border-2 border-black shadow-[8px_8px_0px_#000] overflow-hidden grid grid-cols-1 lg:grid-cols-12 cursor-pointer group hover:translate-y-[-3px] transition-transform"
      >
        <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#0d1117] border-b-2 lg:border-b-0 lg:border-e-2 border-black overflow-hidden relative">
          <img
            src={BLOG_POSTS[0].image}
            alt={BLOG_POSTS[0].alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-4 start-4">
            <span className="px-3 py-1 rounded-full bg-[#f27438] text-[#121118] font-mono font-extrabold text-xs border-2 border-black shadow-[2px_2px_0px_#000]">
              {b.featured}
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-mono font-extrabold text-black/70">
              <span>{(b.categories[BLOG_POSTS[0].category] ?? BLOG_POSTS[0].category).toUpperCase()}</span>
              <span>
                {BLOG_POSTS[0].readTime} · {formatMonthYear(BLOG_POSTS[0].publishDate, locale)}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
              <SiteLink href={ROUTES.blogPost(BLOG_POSTS[0].slug)} onClick={(e) => e.stopPropagation()}>
                {BLOG_POSTS[0].title}
              </SiteLink>
            </h2>
            <p className="text-xs sm:text-sm font-medium text-black/80 leading-relaxed">
              {BLOG_POSTS[0].excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/15">
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-page group-hover:bg-[#f27438] text-fg group-hover:text-[#121118] font-extrabold text-xs border-2 border-black shadow-[3px_3px_0px_#000] transition-colors">
              <span>{b.readFull}</span>
              <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
            </span>
            <span className="text-xs font-mono font-bold text-black/70">
              {fmt(b.by, { author: BLOG_POSTS[0].author })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
