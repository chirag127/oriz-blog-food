import { buildSitemap, type SitemapPage } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { getAllPostSummaries, getPostsByCategory, getPostsBySubcategory } from '@/lib/content';
import { PAGE_SIZE, SITE_URL } from '@/lib/routes';
import { CATEGORIES } from '@/lib/taxonomy';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPostSummaries();
  const pages: SitemapPage[] = [{ path: '', changeFrequency: 'weekly', priority: 1 }];

  const totalHomePages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  for (let p = 2; p <= totalHomePages; p += 1) {
    pages.push({ path: `page/${p}/`, changeFrequency: 'weekly', priority: 0.6 });
  }

  for (const category of CATEGORIES) {
    const catPosts = getPostsByCategory(category.slug);
    pages.push({
      path: `category/${category.slug}/`,
      changeFrequency: 'weekly',
      priority: catPosts.length > 0 ? 0.8 : 0.4,
    });
    for (const sub of category.subcategories) {
      const subPosts = getPostsBySubcategory(category.slug, sub.slug);
      if (subPosts.length > 0) {
        pages.push({
          path: `category/${category.slug}/${sub.slug}/`,
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    }
  }

  for (const post of posts) {
    pages.push({
      path: `${post.slug}/`,
      lastModified: post.updated,
      changeFrequency: 'monthly',
      priority: post.type === 'pillar' ? 0.9 : 0.8,
    });
  }

  pages.push({ path: 'privacy/', changeFrequency: 'yearly', priority: 0.2 });

  return buildSitemap(pages, { baseUrl: SITE_URL });
}
