import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ALL_SERVICES,
  ServiceDetailPage,
  getServiceBySlug,
  getServiceCategoryLabels,
} from '@/features/services';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale } from '@/i18n/server';
import { buildPageMetadata, notFoundMetadata } from '@/lib/seo/metadata';
import {
  breadcrumbSchema,
  breadcrumbTrail,
  jsonLdGraph,
  faqPageSchema,
  serviceSchema,
} from '@/lib/seo/structured-data';

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

// Only slugs from ALL_SERVICES exist; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const service = getServiceBySlug((await params).slug, locale);
  if (!service) return notFoundMetadata(locale);
  return buildPageMetadata({
    // The H1 (`seoHeadline`) unless a shorter search title is set.
    title: service.metaTitle ?? service.seoHeadline,
    description: service.metaDescription ?? service.desc,
    path: ROUTES.service(service.slug),
    image: { url: service.image, alt: service.alt },
    locale,
  });
}

export default async function Page({ params }: PageProps) {
  const locale = await resolveLocale(params);
  const { slug } = await params;
  const service = getServiceBySlug(slug, locale);
  if (!service) notFound();
  const { seo } = getDictionary(locale);
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          serviceSchema(service, locale, getServiceCategoryLabels(locale)[service.category]),
          breadcrumbSchema(
            breadcrumbTrail(
              locale,
              { name: seo.servicesCrumb, path: ROUTES.services },
              { name: service.title, path: ROUTES.service(service.slug) }
            ),
            locale
          ),
          faqPageSchema(service.faqs, ROUTES.service(service.slug), locale)
        )}
      />
      {/* `key` resets simulator/estimator/booking state when switching services. */}
      <ServiceDetailPage key={slug} slug={slug} />
    </>
  );
}
