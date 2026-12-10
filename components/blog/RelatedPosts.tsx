import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import { postPath } from '@/lib/routes';

interface RelatedPostsProps {
  readonly posts: readonly PostSummary[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-posts-heading" className="mt-10 border-t border-border pt-6">
      <h2 id="related-posts-heading" className="text-lg font-semibold text-foreground">
        Related food guides
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/30"
          >
            <div>
              {post.type === 'pillar' && (
                <span className="mb-1.5 inline-block rounded bg-secondary px-1.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                  Pillar guide
                </span>
              )}
              <h3 className="text-sm font-semibold leading-snug text-foreground">
                <Link href={postPath(post.slug)} className="hover:underline">
                  {post.title}
                </Link>
              </h3>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {post.description}
              </p>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{post.readingMinutes} min read</p>
          </article>
        ))}
      </div>
    </section>
  );
}
