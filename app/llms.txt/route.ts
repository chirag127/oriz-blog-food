import { createLlmsTxtHandler } from '@chirag127/seo';
import { getAllPostSummaries } from '@/lib/content';
import { SITE_URL } from '@/lib/routes';
import { FOOD_SITE } from '@/lib/seo';
import { CATEGORIES } from '@/lib/taxonomy';

export const dynamic = 'force-static';

export const GET = createLlmsTxtHandler({
  name: FOOD_SITE.name,
  tagline: FOOD_SITE.tagline ?? '',
  siteUrl: SITE_URL,
  sections: [
    {
      heading: 'Categories',
      entries: CATEGORIES.map((category) => ({
        label: category.title,
        href: `category/${category.slug}/`,
        summary: category.description,
      })),
    },
    {
      heading: 'Guides',
      entries: getAllPostSummaries().map((post) => ({
        label: post.title,
        href: `${post.slug}/`,
        summary: post.tldr,
      })),
    },
  ],
});
