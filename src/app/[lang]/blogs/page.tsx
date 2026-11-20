import type { Metadata } from 'next';
import { BlogPage, getBlogPosts } from '@/features/blogs';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale, type LangPageProps } from '@/i18n/server';
import { buildPageMetadata } from '@/lib/seo/metadata';
import {
  breadcrumbSchema,
  breadcrumbTrail,
  collectionPageSchema,
  jsonLdGraph,
} from '@/lib/seo/structured-data';

// `?category=` only filters on the client; the canonical stays `/blogs` for every variant.
export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { seo } = getDictionary(locale);
  return buildPageMetadata({
    title: seo.blogsTitle,
    description: seo.blogsDescription,
    path: ROUTES.blogs,
    locale,
  });
}

export default async function Page({ params }: LangPageProps) {
  const locale = await resolveLocale(params);
  const { seo } = getDictionary(locale);
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({
            name: seo.blogsTitle,
            description: seo.blogsDescription,
            path: ROUTES.blogs,
            items: getBlogPosts(locale).map((p) => ({ name: p.title, path: ROUTES.blogPost(p.slug) })),
            locale,
          }),
          breadcrumbSchema(
            breadcrumbTrail(locale, { name: seo.blogsCrumb, path: ROUTES.blogs }),
            locale
          )
        )}
      />
      <BlogPage />
    </>
  );
}
