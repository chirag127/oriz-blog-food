import type { NavGroup, SiteNav } from '@chirag127/layout';
import { getCategoryCounts, getSubcategoryCounts } from './content';
import { categoryPath, subcategoryPath } from './routes';
import { CATEGORIES } from './taxonomy';

/**
 * Builds the left sidebar navigation for @chirag127/layout at build time on the server.
 * Shows all 8 food hub categories as collapsible groups, with their subcategories inside.
 */
export function buildFoodSidebarNav(): SiteNav {
  const catCounts = getCategoryCounts();
  const subCounts = getSubcategoryCounts();

  const groups: NavGroup[] = CATEGORIES.map((category) => {
    const count = catCounts.get(category.slug) ?? 0;
    return {
      title: category.title,
      defaultOpen: count > 0,
      hub: {
        title: `All in ${category.title}`,
        href: categoryPath(category.slug),
        badge: count > 0 ? count : undefined,
      },
      items: category.subcategories.map((sub) => {
        const subCount = subCounts.get(`${category.slug}/${sub.slug}`) ?? 0;
        return {
          title: sub.title,
          href: subcategoryPath(category.slug, sub.slug),
          badge: subCount > 0 ? subCount : undefined,
        };
      }),
    };
  });

  return {
    label: 'Food & Cooking categories',
    items: [{ title: 'All food guides', href: '/' }],
    groups,
    bottomItems: [
      { title: 'All Oriz blogs', href: 'https://oriz.in/blog/' },
      { title: 'Privacy', href: '/privacy/' },
    ],
  };
}
