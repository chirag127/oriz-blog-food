interface TldrBoxProps {
  readonly summary: string;
}

/** Build-time TL;DR box rendered from post frontmatter (no runtime AI calls). */
export function TldrBox({ summary }: TldrBoxProps) {
  return (
    <section
      aria-labelledby="tldr-heading"
      className="not-prose my-6 rounded-lg border border-border bg-muted/50 p-4 text-sm leading-relaxed text-foreground"
    >
      <p
        id="tldr-heading"
        className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        TL;DR
      </p>
      <p className="m-0">{summary}</p>
    </section>
  );
}
