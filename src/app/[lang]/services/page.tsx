import type { Metadata } from 'next';
import { ServicesHubPage, getServices } from '@/features/services';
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

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { seo } = getDictionary(locale);
  return buildPageMetadata({
    title: seo.servicesTitle,
    description: seo.servicesDescription,
    path: ROUTES.services,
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
            name: seo.servicesTitle,
            description: seo.servicesDescription,
            path: ROUTES.services,
            items: getServices(locale).map((s) => ({ name: s.title, path: ROUTES.service(s.slug) })),
            locale,
          }),
          breadcrumbSchema(
            breadcrumbTrail(locale, { name: seo.servicesCrumb, path: ROUTES.services }),
            locale
          )
        )}
      />
      <ServicesHubPage />
    </>
  );
}
