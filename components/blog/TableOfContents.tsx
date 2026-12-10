'use client';

import { AnchorProvider, TOCItem, type TOCItemType, useActiveAnchor } from 'fumadocs-core/toc';
import { ListTree } from 'lucide-react';
import type { TocHeading } from '@/lib/mdx';

function toFumadocsToc(headings: readonly TocHeading[]): TOCItemType[] {
  return headings.map((heading) => ({
    title: heading.title,
    url: `#${heading.id}`,
    depth: heading.depth,
  }));
}

function ActiveTocList({ headings }: { readonly headings: readonly TocHeading[] }) {
  const active = useActiveAnchor();

  return (
    <ul className="space-y-1 border-l border-border text-sm">
      {headings.map((heading) => {
        const isActive = active === heading.id;
        return (
          <li key={heading.id}>
            <TOCItem
              href={`#${heading.id}`}
              className={`block border-l-2 py-1 pr-2 transition-colors ${
                heading.depth === 3 ? 'pl-5 text-xs' : 'pl-3'
              } ${
                isActive
                  ? '-ml-px border-foreground font-medium text-foreground'
                  : '-ml-px border-transparent text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground'
              }`}
            >
              {heading.title}
            </TOCItem>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Right sidebar on-page table of contents powered by Fumadocs `AnchorProvider` and `TOCItem`.
 * Non-sticky so it follows the Oriz shell rule (nothing sticky on the page).
 */
export function RightSidebarToc({ headings }: { readonly headings: readonly TocHeading[] }) {
  if (headings.length === 0) return null;
  const items = toFumadocsToc(headings);

  return (
    <aside
      aria-label="On this page"
      data-slot="right-toc"
      className="hidden w-56 shrink-0 border-l border-border pl-4 xl:block"
    >
      <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <ListTree className="size-3.5" aria-hidden="true" />
        On this page
      </p>
      <AnchorProvider toc={items} single>
        <nav aria-label="On this page">
          <ActiveTocList headings={headings} />
        </nav>
      </AnchorProvider>
    </aside>
  );
}

/**
 * In-content table of contents shown at the top of the article so readers on phones and narrow
 * desktop screens can jump directly to any section.
 */
export function InlineToc({ headings }: { readonly headings: readonly TocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <details
      open
      data-slot="inline-toc"
      className="not-prose my-6 rounded-lg border border-border bg-muted/40 p-4 text-sm"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-foreground">
        <ListTree className="size-4 text-muted-foreground" aria-hidden="true" />
        <span>Table of contents</span>
        <span className="ml-auto text-xs font-normal text-muted-foreground">{headings.length} sections</span>
      </summary>
      <nav aria-label="Table of contents" className="mt-3">
        <ol className="space-y-1.5">
          {headings.map((heading) => (
            <li key={heading.id} className={heading.depth === 3 ? 'pl-4 text-xs' : 'text-sm'}>
              <a
                href={`#${heading.id}`}
                data-plain-link="true"
                className="text-muted-foreground transition-colors hover:text-foreground hover:underline"
              >
                {heading.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
