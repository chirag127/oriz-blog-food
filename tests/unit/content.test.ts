import { describe, expect, it } from 'vitest';
import { extractFaqs, getAllPosts, getRelatedPosts, paginate } from '@/lib/content';
import { buildGlossaryMatchers } from '@/lib/glossary';
import { compileMdx, splitWithGlossary } from '@/lib/mdx';
import { resolvePostHref, resolveToolHref, stripHubBasePath, withHubBasePath } from '@/lib/routes';
import { CATEGORIES, findSubcategory } from '@/lib/taxonomy';

describe('content', () => {
  const posts = getAllPosts();

  it('loads every post with valid frontmatter and known taxonomy', () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.hub).toBe('food');
      expect(findSubcategory(post.category, post.subcategory)).toBeDefined();
    }
  });

  it('has unique slugs', () => {
    const slugs = posts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('every pillar reference points to an existing post', () => {
    const slugs = new Set(posts.map((p) => p.slug));
    for (const post of posts) {
      if (post.pillar) expect(slugs.has(post.pillar), `${post.slug} -> ${post.pillar}`).toBe(true);
    }
  });

  it('related posts never include the post itself', () => {
    const first = posts[0];
    if (!first) throw new Error('no posts');
    const related = getRelatedPosts(first, 3);
    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.some((p) => p.slug === first.slug)).toBe(false);
  });

  it('extracts FAQ items only from the Common questions section', () => {
    const body =
      '## Intro\n\n### Not a question\n\nText.\n\n## Common questions\n\n### Is it safe?\n\nYes, **mostly**.\n\n## Sources\n';
    expect(extractFaqs(body)).toEqual([{ question: 'Is it safe?', answer: 'Yes, mostly.' }]);
  });

  it('paginates and clamps the page number', () => {
    const items = Array.from({ length: 25 }, (_, i) => i);
    expect(paginate(items, 3, 12).items).toEqual([24]);
    expect(paginate(items, 99, 12).page).toBe(3);
    expect(paginate([], 1, 12).totalPages).toBe(1);
  });

  it('the taxonomy has 8 categories', () => {
    expect(CATEGORIES).toHaveLength(8);
  });
});

describe('routes', () => {
  const slugs = new Set(['how-to-read-food-labels-india']);

  it('rewrites local /blog/<slug>/ links to hub-relative routes', () => {
    expect(resolvePostHref('/blog/how-to-read-food-labels-india/', slugs)).toBe(
      '/how-to-read-food-labels-india/',
    );
    expect(resolvePostHref('/blog/how-to-read-food-labels-india/#step-1', slugs)).toBe(
      '/how-to-read-food-labels-india/#step-1',
    );
  });

  it('sends other-hub blog links to oriz.in', () => {
    expect(resolvePostHref('/blog/tax/some-post/', slugs)).toBe('https://oriz.in/blog/tax/some-post/');
  });

  it('maps unknown tools to the app home instead of failing', () => {
    expect(resolveToolHref('money', 'does-not-exist')).toBe('https://oriz.in/money/');
    expect(resolveToolHref('nope')).toBe('https://oriz.in/tools/');
    expect(resolveToolHref('dev-tools', 'unit-convert')).toBe('https://oriz.in/dev-tools/convert/');
  });

  it('adds and strips the base path', () => {
    expect(withHubBasePath('/privacy/')).toBe('/blog/food/privacy/');
    expect(stripHubBasePath('/blog/food/privacy/')).toBe('/privacy/');
    expect(stripHubBasePath('/blog/food/')).toBe('/');
  });
});

describe('mdx', () => {
  it('links only the first use of a glossary term', () => {
    const matchers = buildGlossaryMatchers();
    const parts = splitWithGlossary('FSSAI rules. FSSAI again.', new Set(), matchers);
    const terms = parts.filter((p) => typeof p !== 'string');
    expect(terms).toHaveLength(1);
  });

  it('compiles a post and collects heading IDs that match github-slugger', async () => {
    const { headings } = await compileMdx('## In short\n\nText\n\n### Step 1: Read it\n\n## In short\n');
    expect(headings.map((h) => h.id)).toEqual(['in-short', 'step-1-read-it', 'in-short-1']);
  });

  it('compiles every real post without throwing', async () => {
    for (const post of getAllPosts()) {
      const compiled = await compileMdx(post.body);
      expect(compiled.headings.length, post.slug).toBeGreaterThan(0);
    }
  }, 120_000);
});
