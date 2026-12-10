import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly hrefForPage: (page: number) => string;
}

export function Pagination({ currentPage, totalPages, hrefForPage }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
    >
      <div>
        {currentPage > 1 ? (
          <Link
            href={hrefForPage(currentPage - 1)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-border/50 px-3 py-1.5 text-sm text-muted-foreground/60">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}
      </div>

      <ol className="flex items-center gap-1">
        {pages.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <li key={page}>
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground"
                >
                  {page}
                </span>
              ) : (
                <Link
                  href={hrefForPage(page)}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-border text-sm text-foreground transition-colors hover:bg-accent"
                >
                  {page}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <div>
        {currentPage < totalPages ? (
          <Link
            href={hrefForPage(currentPage + 1)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md border border-border/50 px-3 py-1.5 text-sm text-muted-foreground/60">
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
