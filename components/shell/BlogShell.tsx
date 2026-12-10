'use client';

import { ConsentSettingsButton } from '@chirag127/consent';
import { SiteShell as KitShell, type SiteFooterProps, type SiteNav } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { BASE_PATH, stripHubBasePath } from '@/lib/routes';

interface BlogShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent' | 'bottom'>;
  readonly brandIcon: ReactNode;
  readonly copyright: string;
  readonly children: ReactNode;
}

/**
 * Client wrapper around `@chirag127/layout` SiteShell.
 * Keeps the header and left sidebar non-sticky and wires lazy Pagefind Ctrl+K search.
 */
export function BlogShell({ nav, footer, brandIcon, copyright, children }: BlogShellProps) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();

  const handleSearchNavigate = (url: string) => {
    if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) {
      window.location.assign(url);
      return;
    }
    router.push(stripHubBasePath(url));
  };

  return (
    <div className="oriz-shell">
      <KitShell
        brand={{ name: 'Oriz Food & Cooking', href: '/', icon: brandIcon }}
        nav={nav}
        currentPath={pathname}
        linkComponent={Link}
        search={{
          bundlePath: `${BASE_PATH}/pagefind/`,
          label: 'Search food guides...',
          placeholder: 'Search food labels, pressure cookers, idli batter...',
          onNavigate: handleSearchNavigate,
        }}
        footer={{
          ...footer,
          bottom: (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{copyright}</span>
              <ConsentSettingsButton className="cursor-pointer underline underline-offset-4 hover:text-foreground" />
            </div>
          ),
        }}
        mainClassName="block"
      >
        {children}
      </KitShell>
    </div>
  );
}
