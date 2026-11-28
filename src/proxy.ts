import { NextResponse, type NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALE_HEADER,
  LOCALE_STORAGE_KEY,
  isLocale,
  localizePath,
  splitLocale,
} from './i18n/config';

/**
 * Locale routing (see `src/i18n/config.ts` for the URL policy).
 *
 *  /ar/...  → served as-is (Arabic)
 *  /en/...  → 308 to the unprefixed URL (English has no prefix, so there is one URL per page)
 *  /...     → rewritten internally to /en/... — unless the visitor explicitly chose Arabic
 *             earlier (NEXT_LOCALE cookie, set by the language switcher), then 307 to /ar/...
 *
 * Crawlers never send the cookie, so they always see English at `/` and Arabic at `/ar`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale, path } = splitLocale(pathname);
  const hasPrefix = pathname !== path;

  if (hasPrefix && locale === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    return NextResponse.redirect(url, 308);
  }

  // The locale travels as a request header so `app/global-not-found.tsx` (which has no route
  // params) can render the 404 in the visitor's language.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, hasPrefix ? locale : DEFAULT_LOCALE);

  if (hasPrefix) return NextResponse.next({ request: { headers: requestHeaders } });

  const preferred = request.cookies.get(LOCALE_STORAGE_KEY)?.value;
  if (isLocale(preferred) && preferred !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(pathname, preferred);
    return NextResponse.redirect(url, 307);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`;
  url.search = search;
  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, videos, icons,
  // robots.txt, sitemap.xml, manifest.webmanifest).
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
