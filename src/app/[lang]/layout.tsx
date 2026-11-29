import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Cairo,
  IBM_Plex_Sans_Arabic,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import SiteShell from '@/components/layout/SiteShell';
import JsonLd from '@/components/seo/JsonLd';
import { I18nProvider } from '@/i18n/I18nProvider';
import { LOCALES, LOCALE_META, type Locale } from '@/i18n/config';
import { getDictionary, resolveLocale } from '@/i18n/server';
import { absoluteAssetUrl } from '@/lib/seo/canonical';
import { SEO_CONFIG } from '@/lib/seo/config';
import { languageAlternates, localizedUrl, resolveRobots } from '@/lib/seo/metadata';
import { jsonLdGraph, localBusinessSchema, websiteSchema } from '@/lib/seo/structured-data';
import { DEFAULT_THEME, THEME_BOOTSTRAP, THEME_COLORS } from '@/theme/config';
import '../globals.css';

// Self-hosted by next/font: no render-blocking third-party stylesheet, no layout shift on swap.
const fontDisplay = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-bricolage',
});
const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
});
const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  // Only used for small labels — not preloaded so it doesn't compete with the LCP image/text.
  preload: false,
  variable: '--font-jetbrains',
});
// Arabic faces. The arabic subset carries a `unicode-range`, so English pages never download
// them; they are not preloaded for the same reason.
const fontArabicDisplay = Cairo({
  subsets: ['arabic'],
  display: 'swap',
  preload: false,
  variable: '--font-cairo',
});
const fontArabicSans = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-plex-arabic',
});

const FONT_VARIABLES = [fontDisplay, fontSans, fontMono, fontArabicDisplay, fontArabicSans]
  .map((f) => f.variable)
  .join(' ');

/**
 * Runs before first paint: marks the document so the hero's secondary elements (badges, tagline,
 * CTAs, stats) start hidden for their GSAP entrance. Headline and page content are never hidden.
 * Skipped for reduced-motion users. A 2.5s failsafe removes the class even if JavaScript never
 * boots, so nothing can stay invisible.
 */
const MOTION_BOOTSTRAP = `(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var d=document.documentElement;d.classList.add('gsap-pending');setTimeout(function(){d.classList.remove('gsap-pending')},2500)}catch(e){}})();`;

interface RootLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

// Both locales are prerendered. Unknown first segments never reach here: the proxy rewrites any
// unprefixed path to /en/..., so `/fr/x` becomes `/en/fr/x` and hits the localised catch-all 404.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/**
 * Site-wide defaults per language. Every page overrides title/description/canonical/openGraph/
 * twitter through `buildPageMetadata()`; these values are the fallback.
 */
export async function generateMetadata({ params }: Omit<RootLayoutProps, 'children'>): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).meta;
  const image = {
    url: absoluteAssetUrl(SEO_CONFIG.defaultImage.url) ?? SEO_CONFIG.defaultImage.url,
    width: SEO_CONFIG.defaultImage.width,
    height: SEO_CONFIG.defaultImage.height,
    alt: t.ogImageAlt,
  };
  return {
    metadataBase: new URL(SEO_CONFIG.siteUrl),
    title: { default: t.defaultTitle, template: `%s${SEO_CONFIG.titleSuffix}` },
    description: t.defaultDescription,
    applicationName: SEO_CONFIG.siteName,
    authors: [{ name: SEO_CONFIG.siteName, url: SEO_CONFIG.siteUrl }],
    creator: SEO_CONFIG.siteName,
    publisher: SEO_CONFIG.siteName,
    category: 'Home & Commercial Services',
    robots: resolveRobots(),
    formatDetection: { telephone: false, email: false, address: false },
    // Search Console / Bing Webmaster Tools ownership tags (only when configured).
    verification: {
      ...(SEO_CONFIG.verification.google ? { google: SEO_CONFIG.verification.google } : {}),
      ...(SEO_CONFIG.verification.bing ? { other: { 'msvalidate.01': SEO_CONFIG.verification.bing } } : {}),
    },
    alternates: { canonical: localizedUrl('/', locale), languages: languageAlternates('/') },
    // Icons come from file conventions: app/favicon.ico and app/icon.png.
    openGraph: {
      type: 'website',
      siteName: SEO_CONFIG.siteName,
      locale: LOCALE_META[locale].ogLocale,
      url: localizedUrl('/', locale),
      title: t.defaultTitle,
      description: t.defaultDescription,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.defaultTitle,
      description: t.defaultDescription,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export const viewport: Viewport = {
  // Light is the default theme; ThemeToggle updates this meta when the visitor switches.
  themeColor: THEME_COLORS[DEFAULT_THEME],
  colorScheme: 'light dark',
};

export default async function RootLayout({ children, params }: RootLayoutProps) {
  const locale: Locale = await resolveLocale(params);
  const { dir } = LOCALE_META[locale];

  return (
    <html
      lang={locale}
      dir={dir}
      // The inline script below may add `gsap-pending` before hydration.
      suppressHydrationWarning
      className={`scroll-smooth ${FONT_VARIABLES}`}
    >
      <head>
        {/* Theme first (prevents a flash of the wrong theme), then the motion guard. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOTSTRAP }} />
      </head>
      <body
        suppressHydrationWarning
        className="bg-page text-fg font-sans antialiased selection:bg-[#d9f941] selection:text-[#121118]"
      >
        <JsonLd data={jsonLdGraph(localBusinessSchema(locale), websiteSchema())} />
        <I18nProvider locale={locale} dictionary={getDictionary(locale)}>
          <SiteShell>{children}</SiteShell>
        </I18nProvider>
      </body>
    </html>
  );
}
