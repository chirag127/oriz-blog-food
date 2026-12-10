import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export interface BreadcrumbTrailItem {
  readonly label: string;
  readonly href?: string;
}

interface BreadcrumbsProps {
  readonly items: readonly BreadcrumbTrailItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isExternal = Boolean(item.href && /^https?:\/\//i.test(item.href));
          return (
            <li key={`${item.href ?? 'current'}|${item.label}`} className="inline-flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className="font-medium text-foreground">
                  {item.label}
                </span>
              ) : isExternal ? (
                <a href={item.href} className="transition-colors hover:text-foreground hover:underline">
                  {item.label}
                </a>
              ) : (
                <Link href={item.href} className="transition-colors hover:text-foreground hover:underline">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
