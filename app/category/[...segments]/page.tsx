import { JsonLd } from '@chirag127/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { Pagination } from '@/components/blog/Pagination';
import { PostCard } from '@/components/blog/PostCard';
import { getPostsByCategory, getPostsBySubcategory, getSubcategoryCounts, paginate } from '@/lib/content';
import { categoryPath, PAGE_SIZE, SITE_URL, subcategoryPath } from '@/lib/routes';
import { buildListingJsonLd, pageMetadata } from '@/lib/seo';
import { CATEGORIES, findCategory, findSubcategory } from '@/lib/taxonomy';

interface CategoryRouteProps {
  readonly params: Promise<{ readonly segments: readonly string[] }>;
}

interface ResolvedCategoryRoute {
  readonly categorySlug: string;
  readonly subSlug?: string;
  readonly page: number;
}

function parseCategorySegments(segments: readonly string[]): ResolvedCategoryRoute | null {
  if (segments.length === 1 && segments[0]) {
    return { categorySlug: segments[0], page: 1 };
  }
  if (segments.length === 2 && segments[0] && segments[1]) {
    return { categorySlug: segments[0], subSlug: segments[1], page: 1 };
  }
  if (segments.length === 3 && segments[0] && segments[1] === 'page' && segments[2]) {
    const page = Number.parseInt(segments[2], 10);
    if (Number.isFinite(page) && page >= 2) {
      return { categorySlug: segments[0], page };
    }
  }
  if (segments.length === 4 && segments[0] && segments[1] && segments[2] === 'page' && segments[3]) {
    const page = Number.parseInt(segments[3], 10);
    if (Number.isFinite(page) && page >= 2) {
      return { categorySlug: segments[0], subSlug: segments[1], page };
    }
  }
  return null;
}

export function generateStaticParams(): { segments: string[] }[] {
  const params: { segments: string[] }[] = [];

  for (const category of CATEGORIES) {
    params.push({ segments: [category.slug] });
    const catPosts = getPostsByCategory(category.slug);
    const catPages = Math.max(1, Math.ceil(catPosts.length / PAGE_SIZE));
    for (let p = 2; p <= catPages; p += 1) {
      params.push({ segments: [category.slug, 'page', String(p)] });
    }

    for (const sub of category.subcategories) {
      params.push({ segments: [category.slug, sub.slug] });
      const subPosts = getPostsBySubcategory(category.slug, sub.slug);
      const subPages = Math.max(1, Math.ceil(subPosts.length / PAGE_SIZE));
      for (let p = 2; p <= subPages; p += 1) {
        params.push({ segments: [category.slug, sub.slug, 'page', String(p)] });
      }
    }
  }

  return params;
}

export async function generateMetadata({ params }: CategoryRouteProps): Promise<Metadata> {
  const { segments } = await params;
  const resolved = parseCategorySegments(segments);
  if (!resolved) return pageMetadata();

  const category = findCategory(resolved.categorySlug);
  if (!category) return pageMetadata();

  if (resolved.subSlug) {
    const sub = findSubcategory(category.slug, resolved.subSlug);
    if (!sub) return pageMetadata();
    const pageSuffix = resolved.page > 1 ? ` — Page ${resolved.page}` : '';
    const relPath =
      resolved.page > 1
        ? `category/${category.slug}/${sub.slug}/page/${resolved.page}/`
        : `category/${category.slug}/${sub.slug}/`;
    return pageMetadata({
      title: `${sub.title} (${category.title})${pageSuffix}`,
      description: `Guides on ${sub.title.toLowerCase()} in ${category.title.toLowerCase()} on Oriz Food & Cooking.`,
      path: relPath,
    });
  }

  const pageSuffix = resolved.page > 1 ? ` — Page ${resolved.page}` : '';
  const relPath =
    resolved.page > 1 ? `category/${category.slug}/page/${resolved.page}/` : `category/${category.slug}/`;
  return pageMetadata({
    title: `${category.title}${pageSuffix}`,
    description: category.description,
    path: relPath,
  });
}

export default async function CategoryListingPage({ params }: CategoryRouteProps) {
  const { segments } = await params;
  const resolved = parseCategorySegments(segments);
  if (!resolved) notFound();

  const category = findCategory(resolved.categorySlug);
  if (!category) notFound();

  const sub = resolved.subSlug ? findSubcategory(category.slug, resolved.subSlug) : undefined;
  if (resolved.subSlug && !sub) notFound();

  const posts = sub ? getPostsBySubcategory(category.slug, sub.slug) : getPostsByCategory(category.slug);
  const paged = paginate(posts, resolved.page);
  if (resolved.page > paged.totalPages) notFound();

  const subCounts = getSubcategoryCounts();

  const jsonLdCrumbs = [
    { name: 'Oriz', url: 'https://oriz.in/' },
    { name: 'Blog', url: 'https://oriz.in/blog/' },
    { name: 'Food & Cooking', url: SITE_URL },
    { name: category.title, url: new URL(`category/${category.slug}/`, SITE_URL).href },
    ...(sub
      ? [
          {
            name: sub.title,
            url: new URL(`category/${category.slug}/${sub.slug}/`, SITE_URL).href,
          },
        ]
      : []),
  ];

  return (
    <div data-pagefind-ignore="all">
      <JsonLd data={buildListingJsonLd(jsonLdCrumbs)} />

      <Breadcrumbs
        items={[
          { label: 'Oriz', href: 'https://oriz.in/' },
          { label: 'Blog', href: 'https://oriz.in/blog/' },
          { label: 'Food & Cooking', href: '/' },
          sub ? { label: category.title, href: categoryPath(category.slug) } : { label: category.title },
          ...(sub ? [{ label: sub.title }] : []),
        ]}
      />

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {sub ? sub.title : category.title}
          {paged.page > 1 ? ` — Page ${paged.page}` : ''}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {sub ? `Guides on ${sub.title.toLowerCase()} under ${category.title}.` : category.description}
        </p>

        <nav aria-label="Subcategories" className="mt-4 flex flex-wrap gap-2">
          <Link
            href={categoryPath(category.slug)}
            aria-current={!sub ? 'page' : undefined}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              !sub
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            All ({getPostsByCategory(category.slug).length})
          </Link>
          {category.subcategories.map((item) => {
            const count = subCounts.get(`${category.slug}/${item.slug}`) ?? 0;
            const active = sub?.slug === item.slug;
            return (
              <Link
                key={item.slug}
                href={subcategoryPath(category.slug, item.slug)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                {item.title}
                {count > 0 ? ` (${count})` : ''}
              </Link>
            );
          })}
        </nav>
      </header>

      {paged.items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center">
          <p className="text-sm font-medium text-foreground">No guides published in this section yet.</p>
          <p className="mt-1 text-xs text-muted-foreground">
            New food and cooking guides are added regularly. Browse the full category or all food guides in
            the meantime.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {sub && (
              <Link
                href={categoryPath(category.slug)}
                className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
              >
                All in {category.title}
              </Link>
            )}
            <Link
              href="/"
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              All food guides
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {paged.items.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
          <Pagination
            currentPage={paged.page}
            totalPages={paged.totalPages}
            hrefForPage={(page) =>
              sub ? subcategoryPath(category.slug, sub.slug, page) : categoryPath(category.slug, page)
            }
          />
        </>
      )}
    </div>
  );
}
