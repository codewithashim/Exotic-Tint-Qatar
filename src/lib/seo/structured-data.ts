import { ASSETS, ASSET_DIMENSIONS } from '@/config/assets';
import { ROUTES } from '@/config/routes';
import { SITE_CONFIG } from '@/config/site';
import type { BlogPost } from '@/features/blogs';
import {
  SERVICE_CATEGORY_LABELS,
  getServices,
  type ServiceDetail,
} from '@/features/services/data/services-data';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server';
import { absoluteAssetUrl } from './canonical';
import { SEO_CONFIG, getVerifiedSocialProfiles } from './config';
import { localizedUrl } from './metadata';
import { toIsoDate } from './text';

/**
 * Schema.org builders. Rules:
 *  - Only facts that exist in SITE_CONFIG or the content data are emitted.
 *  - No ratings, reviews, prices, offers or street address (none are verified).
 *  - The business and website entities are defined once (root layout) and referenced by `@id`.
 */
type JsonLdNode = Record<string, unknown>;

const SITE = SEO_CONFIG.siteUrl;
export const BUSINESS_ID = `${SITE}/#business`;
export const WEBSITE_ID = `${SITE}/#website`;

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function imageObject(src: string, caption?: string): JsonLdNode | undefined {
  const url = absoluteAssetUrl(src);
  if (!url) return undefined;
  const dims = ASSET_DIMENSIONS[src];
  return {
    '@type': 'ImageObject',
    url,
    ...(dims ? { width: dims.width, height: dims.height } : {}),
    ...(caption ? { caption } : {}),
  };
}

function areaServed(): JsonLdNode[] {
  return [
    // Mix of cities and districts, so the generic Place type is used.
    ...SEO_CONFIG.areaServed.map((name) => ({ '@type': 'Place', name })),
    { '@type': 'Country', name: 'Qatar' },
  ];
}

/**
 * The business itself. Rendered once, site-wide.
 * `HomeAndConstructionBusiness` is the closest schema.org LocalBusiness subtype for window film,
 * surface protection and wallpaper installers (there is no window-tinting type).
 */
export function localBusinessSchema(locale: Locale = DEFAULT_LOCALE): JsonLdNode {
  const sameAs = getVerifiedSocialProfiles();
  const services = getServices(locale);
  return {
    '@type': 'HomeAndConstructionBusiness',
    '@id': BUSINESS_ID,
    name: SITE_CONFIG.name,
    description: getDictionary(locale).meta.defaultDescription,
    url: SITE,
    logo: imageObject(ASSETS.brand.logoPng),
    image: absoluteAssetUrl(ASSETS.og.default),
    telephone: SITE_CONFIG.phone.href.replace(/^tel:/, ''),
    address: { '@type': 'PostalAddress', addressLocality: 'Doha', addressCountry: 'QA' },
    areaServed: areaServed(),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ALL_DAYS,
        opens: SITE_CONFIG.hours.opens,
        closes: SITE_CONFIG.hours.closes,
      },
    ],
    // What the business offers, each linked to its service page entity.
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: getDictionary(locale).seo.servicesCrumb,
      itemListElement: services.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          '@id': `${localizedUrl(ROUTES.service(service.slug), locale)}#service`,
          name: service.title,
        },
      })),
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteSchema(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_CONFIG.name,
    url: SITE,
    inLanguage: ['en', 'ar'],
    publisher: { '@id': BUSINESS_ID },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbSchema(
  items: BreadcrumbItem[],
  locale: Locale = DEFAULT_LOCALE
): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: localizedUrl(item.path, locale),
    })),
  };
}

/** Standard trail: Home → (section) → (page). */
export function breadcrumbTrail(locale: Locale, ...items: BreadcrumbItem[]): BreadcrumbItem[] {
  return [{ name: getDictionary(locale).meta.home, path: ROUTES.home }, ...items];
}

export function serviceSchema(
  service: ServiceDetail,
  locale: Locale = DEFAULT_LOCALE,
  categoryLabel: string = SERVICE_CATEGORY_LABELS[service.category]
): JsonLdNode {
  const url = localizedUrl(ROUTES.service(service.slug), locale);
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.title,
    serviceType: service.title,
    category: categoryLabel,
    description: service.longDescription,
    url,
    image: imageObject(service.image, service.alt),
    provider: { '@id': BUSINESS_ID },
    areaServed: areaServed(),
  };
}

export function blogPostingSchema(post: BlogPost, locale: Locale = DEFAULT_LOCALE): JsonLdNode {
  const url = localizedUrl(ROUTES.blogPost(post.slug), locale);
  const datePublished = toIsoDate(post.publishedAt ?? post.publishDate);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title.length > 110 ? `${post.title.slice(0, 109)}…` : post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    image: imageObject(post.image, post.alt),
    ...(datePublished ? { datePublished, dateModified: toIsoDate(post.updatedAt) ?? datePublished } : {}),
    articleSection: post.category,
    inLanguage: locale,
    // Articles are credited to an in-house team, not a named person.
    author: { '@type': 'Organization', name: post.author, url: SITE },
    publisher: { '@id': BUSINESS_ID },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': `${localizedUrl(ROUTES.service(post.relatedServiceSlug), locale)}#service` },
  };
}

export function collectionPageSchema(input: {
  name: string;
  description: string;
  path: string;
  items: { name: string; path: string }[];
  locale?: Locale;
}): JsonLdNode {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const url = localizedUrl(input.path, locale);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#webpage`,
    name: input.name,
    description: input.description,
    url,
    inLanguage: locale,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': BUSINESS_ID },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: input.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: localizedUrl(item.path, locale),
      })),
    },
  };
}

/**
 * FAQPage for a page whose questions AND answers are visible in its HTML (answers may be
 * collapsed, but must be rendered). Google only shows FAQ rich results for a few site types, but
 * the markup still helps search and AI answers understand the Q&A.
 */
export function faqPageSchema(
  faqs: readonly { q: string; a: string }[],
  path: string,
  locale: Locale = DEFAULT_LOCALE
): JsonLdNode {
  const url = localizedUrl(path, locale);
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    inLanguage: locale,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

/** Wraps nodes into one `@graph` document. */
export function jsonLdGraph(...nodes: JsonLdNode[]): JsonLdNode {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
