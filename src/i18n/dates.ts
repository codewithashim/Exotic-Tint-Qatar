import { toIsoDate } from '@/lib/seo/text';
import type { Locale } from './config';

/**
 * Formats a content date such as "March 2026" (or "2026-03-14") for display.
 * Arabic uses Gulf month names with Western digits (e.g. "مارس 2026"). Unparseable values pass through.
 */
export function formatMonthYear(value: string, locale: Locale): string {
  const iso = toIsoDate(value);
  if (!iso) return value;
  const [year, month] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, (month || 1) - 1, 1));
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-QA-u-nu-latn' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
