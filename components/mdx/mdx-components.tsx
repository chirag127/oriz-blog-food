import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import type { AnchorHTMLAttributes, TableHTMLAttributes } from 'react';
import { getLocalSlugSet } from '@/lib/content';
import { resolvePostHref } from '@/lib/routes';
import { Callout } from './Callout';
import { Chart } from './Chart';
import { GlossaryTerm } from './GlossaryTerm';
import { Mermaid } from './Mermaid';
import { NotAdvice } from './NotAdvice';
import { ToolLink } from './ToolLink';

function ResponsiveTable(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
      <table
        {...props}
        className="w-full border-collapse text-left text-sm leading-relaxed [&_tbody_tr:not(:last-child)]:border-b [&_tbody_tr]:border-border/70 [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:align-top [&_th]:bg-muted/60 [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:font-semibold [&_thead_tr]:border-b [&_thead_tr]:border-border"
      />
    </div>
  );
}

/** Server component: rewrites local `/blog/<slug>/` links to hub routes at build time. */
function MdxLink({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const resolved = resolvePostHref(href, getLocalSlugSet());
  if (resolved.startsWith('/') && !resolved.startsWith('//')) {
    return (
      <Link href={resolved} {...rest}>
        {children}
      </Link>
    );
  }
  const isExternal = /^https?:\/\//i.test(resolved);
  return (
    <a
      href={resolved}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      {...rest}
    >
      {children}
    </a>
  );
}

export const mdxComponents: MDXComponents = {
  a: MdxLink,
  table: ResponsiveTable,
  Callout,
  NotAdvice,
  Chart,
  ToolLink,
  Mermaid,
  GlossaryTerm,
};
