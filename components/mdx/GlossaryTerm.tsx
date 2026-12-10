'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

export interface GlossaryTermProps {
  readonly id: string;
  readonly term: string;
  readonly definition: string;
  readonly category: string;
  readonly children: ReactNode;
}

/**
 * Accessible inline glossary popover built from build-time definitions (zero runtime AI).
 * Opens on click/Enter/Space; closes on Escape or outside click.
 */
export function GlossaryTerm({ term, definition, category, children }: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const popoverId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <span ref={wrapperRef} className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline cursor-pointer rounded-xs border-b border-dashed border-muted-foreground font-inherit text-inherit transition-colors hover:border-foreground hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {children}
      </button>
      {open && (
        <span
          id={popoverId}
          role="dialog"
          aria-label={`Definition of ${term}`}
          className="not-prose absolute top-full left-0 z-40 mt-1.5 block w-72 max-w-[85vw] rounded-lg border border-border bg-popover p-3 text-left text-xs leading-relaxed text-popover-foreground shadow-md"
        >
          <span className="mb-1 flex items-center justify-between gap-2">
            <strong className="text-sm font-semibold text-foreground">{term}</strong>
            <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] text-secondary-foreground">
              {category}
            </span>
          </span>
          <span className="block text-muted-foreground">{definition}</span>
        </span>
      )}
    </span>
  );
}
