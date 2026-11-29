import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, BlogPage, getBlogPostBySlug } from '@/features/blogs';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale } from '@/i18n/server';
import { buildPageMetadata, notFoundMetadata } from '@/lib/seo/metadata';
import {
  blogPostingSchema,
  breadcrumbSchema,
  breadcrumbTrail,
  jsonLdGraph,
} from '@/lib/seo/structured-data';
import { toIsoDate } from '@/lib/seo/text';

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

// Only slugs from BLOG_POSTS exist; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const post = getBlogPostBySlug((await params).slug, locale);
  if (!post) return notFoundMetadata(locale);
  return buildPageMetadata({
    title: post.metaTitle ?? post.title,
    description: post.metaDescription ?? post.excerpt,
    path: ROUTES.blogPost(post.slug),
    image: { url: post.image, alt: post.alt },
    type: 'article',
    publishedTime: toIsoDate(post.publishedAt ?? post.publishDate),
    section: post.category,
    locale,
  });
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const post = getBlogPostBySlug(slug, locale);
  if (!post) notFound();
  const { seo } = getDictionary(locale);
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          blogPostingSchema(post, locale),
          breadcrumbSchema(
            breadcrumbTrail(
              locale,
              { name: seo.blogsCrumb, path: ROUTES.blogs },
              { name: post.title, path: ROUTES.blogPost(post.slug) }
            ),
            locale
          )
        )}
      />
      <BlogPage key={slug} slug={slug} />
    </>
  );
}
