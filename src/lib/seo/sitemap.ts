import type { MetadataRoute } from 'next';
import { ROUTES } from '@/config/routes';
import { BLOG_POSTS } from '@/features/blogs';
import { ALL_SERVICES } from '@/features/services';
import { LOCALES } from '@/i18n/config';
import { absoluteAssetUrl } from './canonical';
import { languageAlternates, localizedUrl } from './metadata';
import { toIsoDate } from './text';

type Entry = MetadataRoute.Sitemap[number];

/** One entry per locale for a path, each listing every language version (hreflang). */
function localizedEntries(path: string, extra: Omit<Entry, 'url'> = {}): Entry[] {
  const languages = languageAlternates(path);
  return LOCALES.map((locale) => ({
    url: localizedUrl(path, locale),
    ...extra,
    alternates: { languages },
  }));
}

/**
 * Every indexable URL. Add a route here when you add a public page.
 *
 * `lastModified` is only emitted when the content has a real date (blog `publishDate`).
 * Static pages have no tracked edit date, so it is omitted rather than faked with `new Date()`.
 * `changeFrequency`/`priority` are omitted: Google ignores them.
 */
export function getSitemapEntries(): MetadataRoute.Sitemap {
  const staticPages = [
    ROUTES.home,
    ROUTES.about,
    ROUTES.services,
    ROUTES.gallery,
    ROUTES.blogs,
    ROUTES.contact,
  ].flatMap((path) => localizedEntries(path));

  const services = ALL_SERVICES.flatMap((service) =>
    localizedEntries(ROUTES.service(service.slug), {
      images: [absoluteAssetUrl(service.image)].filter((src): src is string => Boolean(src)),
    })
  );

  const posts = BLOG_POSTS.flatMap((post) => {
    const lastModified = toIsoDate(post.publishedAt ?? post.publishDate);
    return localizedEntries(ROUTES.blogPost(post.slug), {
      ...(lastModified ? { lastModified } : {}),
      images: [absoluteAssetUrl(post.image)].filter((src): src is string => Boolean(src)),
    });
  });

  // De-duplicate defensively (e.g. two content entries sharing a slug).
  const seen = new Set<string>();
  return [...staticPages, ...services, ...posts].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
