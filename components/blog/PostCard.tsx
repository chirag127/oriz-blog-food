import { Clock } from 'lucide-react';
import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import { categoryPath, postPath, subcategoryPath } from '@/lib/routes';
import { findCategory, findSubcategory } from '@/lib/taxonomy';

interface PostCardProps {
  readonly post: PostSummary;
}

export function PostCard({ post }: PostCardProps) {
  const category = findCategory(post.category);
  const subcategory = findSubcategory(post.category, post.subcategory);

  return (
    <article className="flex flex-col justify-between rounded-lg border border-border bg-card p-5 text-card-foreground transition-colors hover:border-foreground/30">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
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
          {subcategory && (
            <Link
              href={subcategoryPath(post.category, subcategory.slug)}
              className="transition-colors hover:text-foreground hover:underline"
            >
              {subcategory.title}
            </Link>
          )}
        </div>

        <h2 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
          <Link href={postPath(post.slug)} className="hover:underline">
            {post.title}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.description}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
        <span>{post.author}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.updated}>Updated {post.updated}</time>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden="true" />
          {post.readingMinutes} min read
        </span>
      </div>
    </article>
  );
}
