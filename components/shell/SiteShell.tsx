import { UtensilsCrossed } from 'lucide-react';
import type { ReactNode } from 'react';
import { buildFoodSidebarNav } from '@/lib/nav';
import { BlogShell } from './BlogShell';

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"
    aria-hidden="true"
  >
    <UtensilsCrossed className="size-4" />
  </span>
);

interface SiteShellProps {
  readonly children: ReactNode;
}

/** Server component: builds the food hub sidebar nav at build time so post content never ships to the shell. */
export function SiteShell({ children }: SiteShellProps) {
  const nav = buildFoodSidebarNav();
  const year = new Date().getFullYear();

  return (
    <BlogShell
      nav={nav}
      brandIcon={BRAND_ICON}
      copyright={`© ${year} Oriz by Chirag Singhal. Written with primary sources; general information, not medical or legal advice.`}
      footer={{
        brandName: 'Oriz Food & Cooking',
        tagline:
          'Indian cooking science, FSSAI food labels, cookware safety, fermentation, regional dishes and diner rights.',
        columns: [
          {
            title: 'Food hub',
            items: [
              { title: 'All food guides', href: '/' },
              { title: 'Labels & food safety', href: '/category/labels-and-safety/' },
              { title: 'Cooking technique', href: '/category/technique/' },
              { title: 'Kitchen gear', href: '/category/kitchen-gear/' },
            ],
          },
          {
            title: 'More on Oriz',
            items: [
              { title: 'All Oriz blogs', href: 'https://oriz.in/blog/' },
              { title: 'Free tools', href: 'https://oriz.in/tools/' },
              { title: 'Privacy', href: '/privacy/' },
              { title: 'Source code (MIT)', href: 'https://github.com/chirag127/oriz-blog-food' },
            ],
          },
        ],
      }}
    >
      {children}
    </BlogShell>
  );
}
