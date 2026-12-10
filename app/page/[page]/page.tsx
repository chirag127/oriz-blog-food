import { JsonLd } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/blog/Breadcrumbs';
import { Pagination } from '@/components/blog/Pagination';
import { PostCard } from '@/components/blog/PostCard';
import { getAllPostSummaries, paginate } from '@/lib/content';
import { homePagePath, PAGE_SIZE, SITE_URL } from '@/lib/routes';
import { buildListingJsonLd, FOOD_SITE, pageMetadata } from '@/lib/seo';

interface PageRouteProps {
  readonly params: Promise<{ readonly page: string }>;
}

export function generateStaticParams(): { page: string }[] {
  const totalPages = Math.max(1, Math.ceil(getAllPostSummaries().length / PAGE_SIZE));
  if (totalPages <= 1) return [{ page: '1' }];
  const params: { page: string }[] = [];
  for (let p = 2; p <= totalPages; p += 1) {
    params.push({ page: String(p) });
  }
  return params;
}

export async function generateMetadata({ params }: PageRouteProps): Promise<Metadata> {
  const { page: rawPage } = await params;
  const pageNum = Number.parseInt(rawPage, 10);
  if (!Number.isFinite(pageNum) || pageNum < 1) return pageMetadata();
  return pageMetadata({
    title: `Food & Cooking guides — Page ${pageNum}`,
    description: FOOD_SITE.description ?? FOOD_SITE.tagline ?? '',
    path: `page/${pageNum}/`,
    noindex: pageNum === 1,
  });
}

export default async function PaginatedHomePage({ params }: PageRouteProps) {
  const { page: rawPage } = await params;
  const pageNum = Number.parseInt(rawPage, 10);
  const posts = getAllPostSummaries();
  const paged = paginate(posts, pageNum);

  if (!Number.isFinite(pageNum) || pageNum < 1 || pageNum > paged.totalPages) {
    notFound();
  }

  return (
    <div data-pagefind-ignore="all">
      <JsonLd
        data={buildListingJsonLd([
          { name: 'Oriz', url: 'https://oriz.in/' },
          { name: 'Blog', url: 'https://oriz.in/blog/' },
          { name: 'Food & Cooking', url: SITE_URL },
          { name: `Page ${paged.page}`, url: new URL(`page/${paged.page}/`, SITE_URL).href },
        ])}
      />

      <Breadcrumbs
        items={[
          { label: 'Oriz', href: 'https://oriz.in/' },
          { label: 'Blog', href: 'https://oriz.in/blog/' },
          { label: 'Food & Cooking', href: '/' },
          { label: `Page ${paged.page}` },
        ]}
      />

      <header className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Food &amp; Cooking — Page {paged.page}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Showing page {paged.page} of {paged.totalPages} ({paged.totalItems} guides in total).
        </p>
      </header>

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
    </div>
  );
}
