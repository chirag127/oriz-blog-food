import { ArrowUpRight } from 'lucide-react';
import { resolveToolHref } from '@/lib/routes';

export interface ToolLinkProps {
  readonly app: string;
  readonly tool?: string;
  readonly label: string;
}

export function ToolLink({ app, tool, label }: ToolLinkProps) {
  const href = resolveToolHref(app, tool);

  return (
    <div className="not-prose my-5">
      <a
        href={href}
        data-plain-link="true"
        className="group inline-flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
      >
        <span>
          <span className="mr-2 rounded bg-secondary px-1.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
            Tool
          </span>
          {label}
        </span>
        <ArrowUpRight
          className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </a>
    </div>
  );
}
