import {
  articleJsonLd,
  type BreadcrumbItem,
  breadcrumbListJsonLd,
  buildMetadata,
  type FaqItem,
  faqPageJsonLd,
  type JsonLdObject,
  type PageInput,
  type SiteConfig,
  webSiteJsonLd,
} from '@chirag127/seo';
import type { Metadata } from 'next';
import { BASE_PATH, SITE_URL } from './routes';

export const FOOD_SITE: SiteConfig = {
  name: 'Oriz Food & Cooking',
  url: SITE_URL,
  tagline:
    'Indian cooking science, food labels, cookware safety, fermentation, regional dishes and dining rights.',
  description:
    'Evidence-based guides on Indian cooking technique, FSSAI food labels, kitchen gear safety, fermentation science, regional cuisines and diner rights.',
  locale: 'en_IN',
  defaultOgImage: 'og-default.svg',
  twitterHandle: '@oriz_in',
  icons: {
    icon: [{ url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' }],
  },
  manifest: false,
};

export function pageMetadata(page?: PageInput): Metadata {
  return buildMetadata({ site: FOOD_SITE, page });
}

export function buildHomeJsonLd(): JsonLdObject[] {
  return [
    webSiteJsonLd({
      name: FOOD_SITE.name,
      url: SITE_URL,
      description: FOOD_SITE.description,
      inLanguage: 'en-IN',
    }),
    breadcrumbListJsonLd(
      [
        { name: 'Oriz', url: 'https://oriz.in/' },
        { name: 'Blog', url: 'https://oriz.in/blog/' },
        { name: 'Food & Cooking', url: SITE_URL },
      ],
      SITE_URL,
    ),
  ];
}

export function buildListingJsonLd(crumbs: readonly BreadcrumbItem[]): JsonLdObject[] {
  return [breadcrumbListJsonLd(crumbs, SITE_URL)];
}

export interface PostJsonLdInput {
  readonly title: string;
  readonly description: string;
  readonly slug: string;
  readonly author: string;
  readonly published: string;
  readonly updated: string;
  readonly breadcrumbs: readonly BreadcrumbItem[];
  readonly faqs: readonly FaqItem[];
}

export function buildPostJsonLd(input: PostJsonLdInput): JsonLdObject[] {
  const url = new URL(`${input.slug}/`, SITE_URL).href;
  const nodes: JsonLdObject[] = [
    articleJsonLd({
      headline: input.title,
      description: input.description,
      url,
      datePublished: input.published,
      dateModified: input.updated,
      authorName: input.author,
      authorUrl: 'https://chirag127.com/',
      publisherName: 'Oriz',
    }),
    breadcrumbListJsonLd(input.breadcrumbs, SITE_URL),
  ];
  if (input.faqs.length > 0) {
    nodes.push(faqPageJsonLd(input.faqs));
  }
  return nodes;
}
