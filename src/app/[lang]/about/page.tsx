import type { Metadata } from 'next';
import { AboutPage } from '@/features/about';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale, type LangPageProps } from '@/i18n/server';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, breadcrumbTrail, jsonLdGraph } from '@/lib/seo/structured-data';

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { seo } = getDictionary(locale);
  return buildPageMetadata({
    title: seo.aboutTitle,
    description: seo.aboutDescription,
    path: ROUTES.about,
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
          breadcrumbSchema(breadcrumbTrail(locale, { name: seo.aboutCrumb, path: ROUTES.about }), locale)
        )}
      />
      <AboutPage />
    </>
  );
}
