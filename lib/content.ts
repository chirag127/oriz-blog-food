import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { FaqItem } from '@chirag127/seo';
import matter from 'gray-matter';
import { z } from 'zod';
import { PAGE_SIZE } from './routes';
import { CATEGORIES, findCategory, findSubcategory } from './taxonomy';

const isoDate = z
  .union([z.string(), z.date()])
  .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim()))
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), { message: 'Expected YYYY-MM-DD date' });

export const FrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  hub: z.literal('food'),
  category: z.string().min(1),
  subcategory: z.string().min(1),
  tags: z.array(z.string().min(1)).default([]),
  type: z.enum(['pillar', 'supporting']),
  tldr: z.string().min(1),
  author: z.string().min(1),
  published: isoDate,
  updated: isoDate,
  lastChecked: isoDate,
  ymyl: z.boolean().default(false),
  sensitive: z.boolean().default(false),
  pillar: z.string().optional(),
  migratedFrom: z.array(z.string()).optional(),
  sources: z.array(z.string().url()).default([]),
});

export type PostFrontmatter = z.infer<typeof FrontmatterSchema>;

export interface PostSummary extends PostFrontmatter {
  readonly filePath: string;
  readonly wordCount: number;
  readonly readingMinutes: number;
  readonly faqs: readonly FaqItem[];
}

export interface Post extends PostSummary {
  readonly body: string;
}

const CONTENT_DIR = resolve(process.cwd(), 'content');

function walkMdx(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMdx(full));
    } else if (entry.name.endsWith('.mdx')) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripMarkdownInline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export function countWords(body: string): number {
  const withoutCode = body.replace(/```[\s\S]*?```/g, ' ').replace(/<Chart[\s\S]*?\/>/g, ' ');
  const plain = stripMarkdownInline(withoutCode);
  const words = plain.split(/\s+/).filter(Boolean);
  return words.length;
}

/**
 * Extracts visible Q&A items from `## Common questions` (or `## FAQ`) sections for FAQPage JSON-LD.
 * Only questions and answers that appear verbatim in the rendered post are returned.
 */
export function extractFaqs(body: string): FaqItem[] {
  const lines = body.split(/\r?\n/);
  let inFaqSection = false;
  let inFence = false;
  let currentQuestion: string | null = null;
  let currentAnswerLines: string[] = [];
  const items: FaqItem[] = [];

  const flush = (): void => {
    if (!currentQuestion) return;
    const answer = stripMarkdownInline(currentAnswerLines.join(' ').replace(/\s+/g, ' '));
    if (answer.length > 0) {
      items.push({ question: currentQuestion, answer });
    }
    currentQuestion = null;
    currentAnswerLines = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (/^##\s+/.test(trimmed)) {
      flush();
      const heading = trimmed
        .replace(/^##\s+/, '')
        .trim()
        .toLowerCase();
      inFaqSection =
        heading === 'common questions' || heading === 'faq' || heading === 'frequently asked questions';
      continue;
    }

    if (!inFaqSection) continue;

    if (/^###\s+/.test(trimmed)) {
      flush();
      currentQuestion = stripMarkdownInline(trimmed.replace(/^###\s+/, ''));
      continue;
    }

    if (currentQuestion && trimmed.length > 0 && !trimmed.startsWith('<')) {
      currentAnswerLines.push(trimmed.replace(/^[-*]\s+/, ''));
    }
  }
  flush();
  return items;
}

let cachedPosts: Post[] | null = null;

export function getAllPosts(): readonly Post[] {
  if (cachedPosts) return cachedPosts;

  const files = walkMdx(CONTENT_DIR);
  const posts: Post[] = [];
  const seenSlugs = new Set<string>();

  for (const file of files) {
    const raw = readFileSync(file, 'utf8');
    const parsed = matter(raw);
    const frontmatter = FrontmatterSchema.parse(parsed.data);

    if (seenSlugs.has(frontmatter.slug)) {
      throw new Error(`Duplicate post slug "${frontmatter.slug}" in ${file}`);
    }
    seenSlugs.add(frontmatter.slug);

    if (!findCategory(frontmatter.category)) {
      throw new Error(`Unknown category "${frontmatter.category}" in ${file}`);
    }
    if (!findSubcategory(frontmatter.category, frontmatter.subcategory)) {
      throw new Error(`Unknown subcategory "${frontmatter.category}/${frontmatter.subcategory}" in ${file}`);
    }

    const body = parsed.content.trim();
    const wordCount = countWords(body);
    const readingMinutes = Math.max(1, Math.round(wordCount / 220));
    const faqs = extractFaqs(body);

    posts.push({
      ...frontmatter,
      filePath: relative(process.cwd(), file).replaceAll('\\', '/'),
      wordCount,
      readingMinutes,
      faqs,
      body,
    });
  }

  // Pillars first on ties, then newest published date, then title.
  posts.sort((a, b) => {
    if (a.published !== b.published) return b.published.localeCompare(a.published);
    if (a.type !== b.type) return a.type === 'pillar' ? -1 : 1;
    return a.title.localeCompare(b.title);
  });

  cachedPosts = posts;
  return posts;
}

export function getAllPostSummaries(): readonly PostSummary[] {
  return getAllPosts().map(({ body: _body, ...summary }) => summary);
}

export function getLocalSlugSet(): ReadonlySet<string> {
  return new Set(getAllPosts().map((post) => post.slug));
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getPostsByCategory(categorySlug: string): readonly PostSummary[] {
  return getAllPostSummaries().filter((post) => post.category === categorySlug);
}

export function getPostsBySubcategory(categorySlug: string, subSlug: string): readonly PostSummary[] {
  return getAllPostSummaries().filter(
    (post) => post.category === categorySlug && post.subcategory === subSlug,
  );
}

/** Deterministic build-time related posts scoring (no runtime AI). */
export function getRelatedPosts(target: PostSummary, limit = 3): readonly PostSummary[] {
  const targetTags = new Set(target.tags);
  const scored = getAllPostSummaries()
    .filter((candidate) => candidate.slug !== target.slug)
    .map((candidate) => {
      let score = 0;
      if (target.pillar && candidate.slug === target.pillar) score += 6;
      if (candidate.pillar && candidate.pillar === target.slug) score += 5;
      if (candidate.category === target.category) score += 4;
      if (candidate.subcategory === target.subcategory) score += 3;
      for (const tag of candidate.tags) {
        if (targetTags.has(tag)) score += 2;
      }
      if (candidate.type === 'pillar') score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title));

  return scored.slice(0, limit).map((item) => item.candidate);
}

export interface PaginatedResult<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly totalPages: number;
  readonly totalItems: number;
}

export function paginate<T>(items: readonly T[], page: number, pageSize = PAGE_SIZE): PaginatedResult<T> {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    totalPages,
    totalItems: items.length,
  };
}

export function getCategoryCounts(): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const cat of CATEGORIES) counts.set(cat.slug, 0);
  for (const post of getAllPosts()) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }
  return counts;
}

export function getSubcategoryCounts(): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const post of getAllPosts()) {
    const key = `${post.category}/${post.subcategory}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
