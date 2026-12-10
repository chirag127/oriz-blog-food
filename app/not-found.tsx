import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div data-pagefind-ignore="all" className="mx-auto max-w-lg py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Guide not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The food guide or category you asked for does not exist at this address.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          All food guides
        </Link>
        <a
          href="https://oriz.in/blog/"
          className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
        >
          All Oriz blogs
        </a>
      </div>
    </div>
  );
}
