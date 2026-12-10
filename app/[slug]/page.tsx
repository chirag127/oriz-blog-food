import { JsonLd } from '@chirag127/seo';
import { CalendarCheck, Clock, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { PostAdSlot } from '@/components/blog/PostAdSlot';
import { RelatedPosts } from '@/components/blog/RelatedPosts';
import { InlineToc, RightSidebarToc } from '@/components/blog/TableOfContents';
import { TldrBox } from '@/components/blog/TldrBox';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { getAllPosts, getPostBySlug, getRelatedPosts } from '@/lib/content';
import { compileMdx } from '@/lib/mdx';
import { categoryPath, SITE_URL, subcategoryPath } from '@/lib/routes';
import { buildPostJsonLd, pageMetadata } from '@/lib/seo';
import { findCategory, findSubcategory } from '@/lib/taxonomy';

interface PostPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export function generateStaticParams(): { slug: string }[] {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return pageMetadata();

  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `${post.slug}/`,
    type: 'article',
    publishedTime: post.published,
    modifiedTime: post.updated,
    authors: [post.author],
    keywords: post.tags,
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const category = findCategory(post.category);
  const subcategory = findSubcategory(post.category, post.subcategory);
  const { Content, headings } = await compileMdx(post.body);
  const related = getRelatedPosts(post, 3);

  const jsonLdBreadcrumbs = [
    { name: 'Oriz', url: 'https://oriz.in/' },
    { name: 'Blog', url: 'https://oriz.in/blog/' },
    { name: 'Food & Cooking', url: SITE_URL },
    ...(category
      ? [{ name: category.title, url: new URL(`category/${category.slug}/`, SITE_URL).href }]
      : []),
    ...(category && subcategory
      ? [
          {
            name: subcategory.title,
            url: new URL(`category/${category.slug}/${subcategory.slug}/`, SITE_URL).href,
          },
        ]
      : []),
    { name: post.title, url: new URL(`${post.slug}/`, SITE_URL).href },
  ];

  return (
    <div>
      <JsonLd
        data={buildPostJsonLd({
          title: post.title,
          description: post.description,
          slug: post.slug,
          author: post.author,
          published: post.published,
          updated: post.updated,
          breadcrumbs: jsonLdBreadcrumbs,
          faqs: post.faqs,
        })}
      />

      <Breadcrumbs
        items={[
          { label: 'Oriz', href: 'https://oriz.in/' },
          { label: 'Blog', href: 'https://oriz.in/blog/' },
          { label: 'Food & Cooking', href: '/' },
          ...(category ? [{ label: category.title, href: categoryPath(category.slug) }] : []),
          ...(category && subcategory
            ? [{ label: subcategory.title, href: subcategoryPath(category.slug, subcategory.slug) }]
            : []),
          { label: post.title },
        ]}
      />

      <div className="flex items-start gap-8">
        <div className="min-w-0 flex-1 max-w-3xl">
          <header className="mb-6 border-b border-border pb-6">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              {post.type === 'pillar' && (
                <span className="rounded bg-primary px-2 py-0.5 font-semibold text-primary-foreground">
                  Pillar guide
                </span>
              )}
              {category && (
                <Link
                  href={categoryPath(category.slug)}
                  className="rounded bg-secondary px-2 py-0.5 font-medium text-secondary-foreground transition-colors hover:bg-accent"
                >
                  {category.title}
                </Link>
              )}
              {category && subcategory && (
                <Link
                  href={subcategoryPath(category.slug, subcategory.slug)}
                  className="rounded border border-border px-2 py-0.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {subcategory.title}
                </Link>
              )}
              {post.ymyl && (
                <span className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 text-muted-foreground">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Primary sources checked
                </span>
              )}
            </div>

            <h1
              data-pagefind-meta="title"
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {post.title}
            </h1>

            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{post.description}</p>

            <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              <div>
                <dt className="sr-only">Author</dt>
                <dd className="font-medium text-foreground">By {post.author}</dd>
              </div>
              <div className="inline-flex items-center gap-1">
                <CalendarCheck className="size-3.5" aria-hidden="true" />
                <dt className="sr-only">Last checked</dt>
                <dd>
                  Checked <time dateTime={post.lastChecked}>{post.lastChecked}</time>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Updated</dt>
                <dd>
                  Updated <time dateTime={post.updated}>{post.updated}</time>
                </dd>
              </div>
              <div className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />
                <dt className="sr-only">Reading time</dt>
                <dd>
                  {post.readingMinutes} min read ({post.wordCount.toLocaleString('en-IN')} words)
                </dd>
              </div>
            </dl>
          </header>

          <TldrBox summary={post.tldr} />

          <InlineToc headings={headings} />

          <article data-pagefind-body className="blog-prose prose prose-neutral max-w-none dark:prose-invert">
            <Content components={mdxComponents} />
          </article>

          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-xs">
              <span className="font-medium text-muted-foreground">Topics:</span>
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-md bg-secondary px-2 py-0.5 text-secondary-foreground">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <PostAdSlot sensitive={post.sensitive} />

          <RelatedPosts posts={related} />
        </div>

        <RightSidebarToc headings={headings} />
      </div>
    </div>
  );
}
