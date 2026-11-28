import type { Metadata } from 'next';
import { HomePage } from '@/features/home';
import { ROUTES } from '@/config/routes';
import { getDictionary, resolveLocale, type LangPageProps } from '@/i18n/server';
import { buildPageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const { meta } = getDictionary(locale);
  return buildPageMetadata({
    title: meta.defaultTitle,
    description: meta.defaultDescription,
    path: ROUTES.home,
    locale,
  });
}

export default function Page() {
  return <HomePage />;
}
