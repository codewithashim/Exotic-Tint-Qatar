import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Bricolage_Grotesque, Cairo, IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import { ROUTES } from '@/config/routes';
import { DEFAULT_LOCALE, LOCALE_HEADER, LOCALE_META, isLocale, localizePath } from '@/i18n/config';
import { getDictionary } from '@/i18n/server';
import { THEME_BOOTSTRAP } from '@/theme/config';
import './globals.css';

/*
 * Global 404 for every unmatched URL. The root layout lives in the dynamic `[lang]` segment, so
 * Next renders this standalone document instead (see `experimental.globalNotFound`). It must
 * bring its own <html>, fonts and styles. The locale comes from the proxy's request header.
 */
const fontDisplay = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', variable: '--font-bricolage' });
const fontSans = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-jakarta' });
const fontArabicDisplay = Cairo({ subsets: ['arabic'], display: 'swap', preload: false, variable: '--font-cairo' });
const fontArabicSans = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-plex-arabic',
});

export const metadata: Metadata = {
  title: '404',
  robots: { index: false, follow: false },
};

export default async function GlobalNotFound() {
  const value = (await headers()).get(LOCALE_HEADER);
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;
  const other = locale === 'ar' ? 'en' : 'ar';
  const t = getDictionary(locale).notFound;
  const fonts = [fontDisplay, fontSans, fontArabicDisplay, fontArabicSans].map((f) => f.variable).join(' ');

  return (
    <html lang={locale} dir={LOCALE_META[locale].dir} className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
      </head>
      <body className="min-h-screen bg-page text-fg font-sans antialiased flex items-center">
        <title>{`${t.title} | Exotic Tint Qatar`}</title>
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
          <p className="font-mono text-xs font-extrabold tracking-wider text-tangerine">404</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-fg">{t.title}</h1>
          <p className="text-sm text-fg-dim">{t.body}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={localizePath(ROUTES.home, locale)}
              className="inline-flex px-6 py-3 rounded-2xl bg-[#d9f941] text-[#121118] font-display font-extrabold text-sm border-2 border-black shadow-[4px_4px_0px_#000]"
            >
              {t.cta}
            </a>
            <a
              href={localizePath(ROUTES.home, other)}
              lang={other}
              className="inline-flex px-6 py-3 rounded-2xl bg-surface text-fg font-display font-extrabold text-sm border-2 border-black"
            >
              {getDictionary(other).notFound.cta}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
