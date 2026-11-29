import type { Metadata } from 'next';
import { ContactPage } from '@/features/contact';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale, type LangPageProps } from '@/i18n/server';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, breadcrumbTrail, faqPageSchema, jsonLdGraph } from '@/lib/seo/structured-data';

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { seo } = getDictionary(locale);
  return buildPageMetadata({
    title: seo.contactTitle,
    description: seo.contactDescription,
    path: ROUTES.contact,
    locale,
  });
}

export default async function Page({ params }: LangPageProps) {
  const locale = await resolveLocale(params);
  const { seo, contact } = getDictionary(locale);
  return (
    <>
      <JsonLd
        data={jsonLdGraph(
          breadcrumbSchema(
            breadcrumbTrail(locale, { name: seo.contactCrumb, path: ROUTES.contact }),
            locale
          ),
          faqPageSchema(contact.faqs, ROUTES.contact, locale)
        )}
      />
      <ContactPage />
    </>
  );
}
