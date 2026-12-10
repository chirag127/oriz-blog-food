import { evaluate } from '@mdx-js/mdx';
import { remarkMdxMermaid } from 'fumadocs-core/mdx-plugins/remark-mdx-mermaid';
import GithubSlugger from 'github-slugger';
import type { Heading, Parent, Root, Text } from 'mdast';
import { toString as mdastToString } from 'mdast-util-to-string';
import type { MDXComponents } from 'mdx/types';
import type { ComponentType } from 'react';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { buildGlossaryMatchers, type GlossaryEntry, type GlossaryMatcher } from './glossary';

export interface TocHeading {
  readonly id: string;
  readonly title: string;
  readonly depth: 2 | 3;
}

interface MdxJsxAttribute {
  type: 'mdxJsxAttribute';
  name: string;
  value: string;
}

interface MdxJsxTextElement {
  type: 'mdxJsxTextElement';
  name: string;
  attributes: MdxJsxAttribute[];
  children: { type: 'text'; value: string }[];
}

/**
 * Remark plugin: gives every heading a github-slugger ID (same algorithm as Fumadocs and GitHub) and
 * collects h2/h3 headings for the table of contents, so TOC links always match the rendered IDs.
 */
export function remarkHeadingIds(options: { readonly collect?: TocHeading[] } = {}) {
  return (tree: Root): void => {
    const slugger = new GithubSlugger();
    visit(tree, 'heading', (node: Heading) => {
      const title = mdastToString(node).trim();
      if (!title) return;
      const id = slugger.slug(title);
      const data = (node.data ?? {}) as { hProperties?: Record<string, unknown> };
      data.hProperties = { ...(data.hProperties ?? {}), id };
      node.data = data as Heading['data'];
      if (node.depth === 2 || node.depth === 3) {
        options.collect?.push({ id, title, depth: node.depth });
      }
    });
  };
}

type TextOrGlossary = string | { readonly entry: GlossaryEntry; readonly matched: string };

export function splitWithGlossary(
  input: string,
  matchedIds: Set<string>,
  matchers: readonly GlossaryMatcher[],
): TextOrGlossary[] {
  let bestIndex = Number.POSITIVE_INFINITY;
  let bestMatch: { entry: GlossaryEntry; text: string } | null = null;

  for (const { entry, regex } of matchers) {
    if (matchedIds.has(entry.id)) continue;
    const hit = regex.exec(input);
    if (!hit) continue;
    const text = hit[1] ?? hit[0];
    if (hit.index < bestIndex || (hit.index === bestIndex && text.length > (bestMatch?.text.length ?? 0))) {
      bestIndex = hit.index;
      bestMatch = { entry, text };
    }
  }

  if (!bestMatch) return [input];

  matchedIds.add(bestMatch.entry.id);
  const parts: TextOrGlossary[] = [];
  const before = input.slice(0, bestIndex);
  const after = input.slice(bestIndex + bestMatch.text.length);
  if (before.length > 0) parts.push(before);
  parts.push({ entry: bestMatch.entry, matched: bestMatch.text });
  if (after.length > 0) parts.push(...splitWithGlossary(after, matchedIds, matchers));
  return parts;
}

const BLOCKED_NODE_TYPES = new Set([
  'heading',
  'link',
  'linkReference',
  'code',
  'inlineCode',
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
  'table',
]);

/**
 * Remark plugin: wraps the first use of each glossary term in prose with `<GlossaryTerm>`.
 * Skips headings, links, code, tables and JSX components.
 */
export function remarkGlossaryTerms() {
  const matchers = buildGlossaryMatchers();

  return (tree: Root): void => {
    const matchedIds = new Set<string>();

    const walk = (node: Parent): void => {
      if (BLOCKED_NODE_TYPES.has(node.type)) return;
      const nextChildren: unknown[] = [];
      let changed = false;

      for (const child of node.children) {
        if (child.type === 'text') {
          const fragments = splitWithGlossary((child as Text).value, matchedIds, matchers);
          if (fragments.length === 1 && typeof fragments[0] === 'string') {
            nextChildren.push(child);
            continue;
          }
          changed = true;
          for (const frag of fragments) {
            if (typeof frag === 'string') {
              nextChildren.push({ type: 'text', value: frag });
            } else {
              const jsx: MdxJsxTextElement = {
                type: 'mdxJsxTextElement',
                name: 'GlossaryTerm',
                attributes: [
                  { type: 'mdxJsxAttribute', name: 'id', value: frag.entry.id },
                  { type: 'mdxJsxAttribute', name: 'term', value: frag.entry.term },
                  { type: 'mdxJsxAttribute', name: 'definition', value: frag.entry.definition },
                  { type: 'mdxJsxAttribute', name: 'category', value: frag.entry.category },
                ],
                children: [{ type: 'text', value: frag.matched }],
              };
              nextChildren.push(jsx);
            }
          }
        } else {
          if ('children' in child && Array.isArray(child.children)) walk(child as Parent);
          nextChildren.push(child);
        }
      }

      if (changed) (node as { children: unknown[] }).children = nextChildren;
    };

    walk(tree);
  };
}

export interface CompiledPost {
  readonly Content: ComponentType<{ components?: MDXComponents }>;
  readonly headings: readonly TocHeading[];
}

/** Compiles one post at build time. Runs only on the server during `next build`. */
export async function compileMdx(source: string): Promise<CompiledPost> {
  const headings: TocHeading[] = [];
  const evaluated = await evaluate(source, {
    ...runtime,
    remarkPlugins: [
      remarkGfm,
      [remarkHeadingIds, { collect: headings }],
      remarkMdxMermaid,
      remarkGlossaryTerms,
    ],
  });
  return {
    Content: evaluated.default as ComponentType<{ components?: MDXComponents }>,
    headings,
  };
}
