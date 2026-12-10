import { JsonLd } from '@chirag127/seo';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { Pagination } from '@/components/blog/Pagination';
import { PostCard } from '@/components/blog/PostCard';
import { getAllPostSummaries, getCategoryCounts, paginate } from '@/lib/content';
import { categoryPath, homePagePath } from '@/lib/routes';
import { buildHomeJsonLd, FOOD_SITE, pageMetadata } from '@/lib/seo';
import { CATEGORIES } from '@/lib/taxonomy';

export const metadata = pageMetadata({
  title: FOOD_SITE.name,
  description: FOOD_SITE.description ?? FOOD_SITE.tagline ?? '',
  path: '',
});

export default function FoodHubHomePage() {
  const posts = getAllPostSummaries();
  const catCounts = getCategoryCounts();
  const paged = paginate(posts, 1);

  return (
    <div data-pagefind-ignore="all">
      <JsonLd data={buildHomeJsonLd()} />

      <Breadcrumbs
        items={[
          { label: 'Oriz', href: 'https://oriz.in/' },
          { label: 'Blog', href: 'https://oriz.in/blog/' },
          { label: 'Food & Cooking' },
        ]}
      />

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Food &amp; Cooking</h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {FOOD_SITE.description}
        </p>
        <p className="mt-3 text-xs text-muted-foreground">
          {posts.length} guides across {CATEGORIES.length} categories · Primary sources cited on every post
        </p>
      </header>

      <section aria-labelledby="categories-heading" className="mb-10">
        <h2 id="categories-heading" className="mb-4 text-lg font-semibold text-foreground">
          Browse by category
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const count = catCounts.get(category.slug) ?? 0;
            return (
              <Link
                key={category.slug}
                href={categoryPath(category.slug)}
                className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/30 hover:bg-accent/40"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{category.title}</h3>
                    <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{category.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="latest-guides-heading">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 id="latest-guides-heading" className="text-lg font-semibold text-foreground">
            All food guides
          </h2>
          <span className="text-xs text-muted-foreground">
            Page {paged.page} of {paged.totalPages}
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {paged.items.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        <Pagination
          currentPage={paged.page}
          totalPages={paged.totalPages}
          hrefForPage={(page) => homePagePath(page)}
        />
      </section>
    </div>
  );
}
