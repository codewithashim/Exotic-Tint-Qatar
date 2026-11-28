import { lang } from 'next/root-params';
import { ROUTES } from '@/config/routes';
import { DEFAULT_LOCALE, isLocale, localizePath } from '@/i18n/config';
import { getDictionary } from '@/i18n/server';

/**
 * Localised 404 (Server Component). Rendered inside the `[lang]` layout, so the header, footer
 * and `<html lang dir>` match the visitor's language; the locale comes from `next/root-params`.
 */
export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;
  const t = getDictionary(locale).notFound;
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
      <title>{t.title}</title>
      <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-tangerine">404</p>
      <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-fg">{t.title}</h1>
      <p className="text-sm text-fg-dim">{t.body}</p>
      <a
        href={localizePath(ROUTES.home, locale)}
        className="inline-flex px-6 py-3 rounded-2xl bg-[#d9f941] text-[#121118] font-display font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000]"
      >
        {t.cta}
      </a>
    </section>
  );
}
